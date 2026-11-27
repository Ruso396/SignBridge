import { writeFileSync } from 'node:fs';

/**
 * Runtime check inside headless Chrome.
 *
 * The in-app browser cannot render while its window is hidden, so this script
 * attaches to a local headless Chrome over CDP. It exercises the real Expo web
 * bundle: typing, translation, rAF playback, pose propagation to the SVG, and
 * pause/resume/replay/stop controls.
 *
 * Usage:
 *   1. npx expo start --web --port 8081
 *   2. chrome --headless=new --remote-debugging-port=9333 about:blank
 *   3. node scripts/runtime-check.mjs
 */
const CDP_PORT = Number(process.env.CDP_PORT ?? 9333);
const APP_URL = process.env.APP_URL ?? 'http://localhost:8081';

class CdpClient {
  constructor(url) {
    this.url = url;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
  }

  async connect() {
    this.ws = new WebSocket(this.url);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        if (message.error) pending.reject(new Error(JSON.stringify(message.error)));
        else pending.resolve(message.result);
        return;
      }
      const handlers = this.listeners.get(message.method);
      if (handlers) handlers.forEach((handler) => handler(message.params));
    });
  }

  send(method, params = {}) {
    const id = this.nextId;
    this.nextId += 1;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  on(method, handler) {
    const handlers = this.listeners.get(method) ?? [];
    handlers.push(handler);
    this.listeners.set(method, handlers);
  }

  waitForEvent(method, timeoutMs = 30000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`Timed out waiting for ${method}`)), timeoutMs);
      const handler = (params) => {
        clearTimeout(timer);
        resolve(params);
      };
      this.on(method, handler);
    });
  }

  close() {
    this.ws?.close();
  }
}

async function evaluate(client, expression) {
  const result = await client.send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (result.exceptionDetails) {
    const description =
      result.exceptionDetails.exception?.description ??
      result.exceptionDetails.text ??
      'Runtime exception';
    throw new Error(description);
  }
  return result.result?.value;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(client, expression, timeoutMs = 30000, label = expression) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const value = await evaluate(client, expression);
    if (value) return value;
    await sleep(120);
  }
  throw new Error(`Timed out waiting for: ${label}`);
}

const PAGE_HELPERS = `
window.__signBridge = {
  setText(text) {
    const textarea = document.querySelector('textarea');
    if (!textarea) throw new Error('textarea missing');
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    setter.call(textarea, text);
    textarea.dispatchEvent(new InputEvent('input', {
      bubbles: true,
      inputType: 'insertText',
      data: text,
    }));
    return textarea.value;
  },
  click(label) {
    const button = [...document.querySelectorAll('[role="button"],button')]
      .find((element) => (element.innerText || '').trim() === label || element.getAttribute('aria-label') === label);
    if (!button) throw new Error('button missing: ' + label);
    if (button.disabled) throw new Error('button disabled: ' + label);
    button.click();
    return true;
  },
  clickTranslate() {
    const button = document.querySelector('button[aria-label="Translate to sign"]');
    if (!button) throw new Error('translate button missing');
    if (button.disabled) throw new Error('translate button still disabled');
    button.click();
    return true;
  },
  read() {
    const body = document.body.innerText;
    const svg = [...document.querySelectorAll('svg')]
      .find((candidate) => candidate.getBoundingClientRect().height > 300);
    let stage = null;
    if (svg) {
      const key = Object.keys(svg).find((candidate) => candidate.startsWith('__reactFiber$'));
      let fiber = key ? svg[key] : null;
      for (let depth = 0; depth < 18 && fiber; depth += 1) {
        const props = fiber.memoizedProps;
        if (props && props.pose && 'currentTokenIndex' in props) {
          stage = props;
          break;
        }
        fiber = fiber.return;
      }
    }
    const handTransforms = svg
      ? [...svg.querySelectorAll('g[transform^="translate"]')].map((group) => group.getAttribute('transform'))
      : [];
    return {
      status: body.match(/PROTOTYPE\\n([A-Z]+)/)?.[1] ?? null,
      current: body.match(/CURRENT SIGN\\n([^\\n]+)/)?.[1] ?? null,
      progressText: body.match(/(\\d+)% • ([0-9.]+s) \\/ ([0-9.]+s)/)?.slice(0, 4) ?? null,
      hasSequence: body.includes('SIGN SEQUENCE') && !body.includes('No playable signs yet'),
      label: stage?.currentToken?.label ?? null,
      playbackStatus: stage?.status ?? null,
      positionMs: stage ? Math.round(stage.positionMs) : null,
      percent: stage ? Math.round(stage.overallProgress * 100) : null,
      pose: stage?.pose ?? null,
      leftTransform: handTransforms[1] ?? null,
      rightTransform: handTransforms[2] ?? null,
    };
  },
};
`;

function summarize(samples) {
  return samples.map((sample, index) => ({
    index,
    wallMs: index * 150,
    label: sample.label,
    status: sample.playbackStatus,
    ms: sample.positionMs,
    percent: sample.percent,
    progressText: sample.progressText?.[0] ?? null,
    left: sample.pose ? [Math.round(sample.pose.leftHand.x), Math.round(sample.pose.leftHand.y)] : null,
    right: sample.pose ? [Math.round(sample.pose.rightHand.x), Math.round(sample.pose.rightHand.y)] : null,
    lShape: sample.pose?.leftShape,
    rShape: sample.pose?.rightShape,
    head: sample.pose ? [sample.pose.headTilt, sample.pose.headNod] : null,
    expression: sample.pose?.expression,
    leftTransform: sample.leftTransform,
    rightTransform: sample.rightTransform,
  }));
}

async function typeAndTranslate(client, text) {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    await evaluate(
      client,
      `(() => {
        const textarea = document.querySelector('textarea');
        textarea.focus();
        textarea.select();
        return textarea.value;
      })()`
    );
    // Trusted text insertion, so React Native Web's TextInput state updates.
    await client.send('Input.insertText', { text });
    try {
      await waitFor(
        client,
        `!document.querySelector('button[aria-label="Translate to sign"]')?.disabled`,
        2500,
        `translate enabled for ${text}`
      );
      break;
    } catch (error) {
      if (attempt === 3) throw error;
      await sleep(300);
    }
  }
  await evaluate(client, 'window.__signBridge.clickTranslate()');
  await sleep(300);
}

async function samplePlayback(client, { durationMs = 6000, intervalMs = 150 } = {}) {
  const samples = [];
  const started = Date.now();
  while (Date.now() - started < durationMs) {
    samples.push(await evaluate(client, 'window.__signBridge.read()'));
    await sleep(intervalMs);
  }
  return samples;
}

async function main() {
  const targets = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json();
  const target = targets.find((candidate) => candidate.type === 'page');
  if (!target) throw new Error('No page target in headless Chrome');

  const client = new CdpClient(target.webSocketDebuggerUrl);
  await client.connect();

  const consoleErrors = [];
  client.on('Runtime.exceptionThrown', (params) => {
    consoleErrors.push(params.exceptionDetails?.exception?.description ?? params.exceptionDetails?.text ?? 'exception');
  });
  client.on('Runtime.consoleAPICalled', (params) => {
    if (params.type === 'error') {
      consoleErrors.push(params.args?.map((arg) => arg.value ?? arg.description ?? '').join(' '));
    }
  });

  await client.send('Page.enable');
  await client.send('Runtime.enable');
  await client.send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await client.send('Page.setWebLifecycleState', { state: 'active' });

  await client.send('Page.navigate', { url: APP_URL });
  await waitFor(client, "document.body.innerText.includes('SIGN BRIDGE')", 45000, 'app boot');
  // Expo Router renders the shell before React attaches to the controls. Wait
  // for the textarea fiber and a short settle time so the first typed sentence
  // is not inserted before hydration.
  await waitFor(
    client,
    `(() => {
      const textarea = document.querySelector('textarea');
      return Boolean(textarea) && Object.keys(textarea).some((key) => key.startsWith('__reactFiber$'));
    })()`,
    45000,
    'text input hydration'
  );
  await sleep(1500);
  await client.send('Page.bringToFront');
  await evaluate(client, PAGE_HELPERS);

  const rafProbe = await evaluate(
    client,
    `(async () => {
      const start = performance.now();
      const timestamps = [];
      await new Promise((resolve) => {
        const step = (now) => {
          timestamps.push(Math.round(now - start));
          if (timestamps.length >= 5) resolve();
          else requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
      return timestamps;
    })()`
  );

  const report = { rafProbe, scenarios: {}, consoleErrors };

  const runScenario = async (name, text, { sampleMs = 5500 } = {}) => {
    await typeAndTranslate(client, text);
    await waitFor(
      client,
      "!document.body.innerText.includes('TRANSLATING') && (document.body.innerText.includes('playable sign') || document.body.innerText.includes('No playable signs'))",
      15000,
      `${name} translation`
    );
    await sleep(150);
    const samples = await samplePlayback(client, { durationMs: sampleMs });
    const final = await evaluate(client, 'window.__signBridge.read()');
    report.scenarios[name] = {
      text,
      samples: summarize(samples),
      final: { status: final.status, current: final.current, progressText: final.progressText, hasSequence: final.hasSequence },
    };
    return report.scenarios[name];
  };

  try {
    // Completion without per-frame sampling: proves the loop reaches 100% and
    // flips to COMPLETE on its own rather than needing a UI read to advance.
    await typeAndTranslate(client, 'hello banana');
    const started = Date.now();
    let bodyStatus = null;
    while (Date.now() - started < 8000) {
      await sleep(250);
      bodyStatus = await evaluate(
        client,
        "document.body.innerText.match(/PROTOTYPE\\n([A-Z]+)/)?.[1] ?? null"
      );
      if (bodyStatus === 'COMPLETE') break;
    }
    const completionFinal = await evaluate(client, 'window.__signBridge.read()');
    report.scenarios.completion = {
      elapsedMs: Date.now() - started,
      bodyStatus,
      progressText: completionFinal.progressText,
      current: completionFinal.current,
    };
  } catch (error) {
    report.scenarios.completion = { error: String(error) };
  }

  try {
    await runScenario('greeting', 'Hi, how are you?', { sampleMs: 4500 });
  } catch (error) {
    report.scenarios.greeting = { error: String(error) };
  }

  try {
    await typeAndTranslate(client, 'Please help me');
    await sleep(400);
    const beforePause = await evaluate(client, 'window.__signBridge.read()');
    await evaluate(client, 'window.__signBridge.click("Pause")');
    const paused = await evaluate(client, 'window.__signBridge.read()');
    await sleep(700);
    const stillPaused = await evaluate(client, 'window.__signBridge.read()');
    await evaluate(client, 'window.__signBridge.click("Resume")');
    await sleep(500);
    const resumed = await evaluate(client, 'window.__signBridge.read()');
    await evaluate(client, 'window.__signBridge.click("Stop")');
    const stopped = await evaluate(client, 'window.__signBridge.read()');
    await evaluate(client, 'window.__signBridge.click("Replay")');
    await sleep(500);
    const replayed = await evaluate(client, 'window.__signBridge.read()');
    report.scenarios.controls = {
      beforePause: { body: beforePause.status, percent: beforePause.percent },
      paused: { body: paused.status, percent: paused.percent },
      stillPaused: { body: stillPaused.status, percent: stillPaused.percent },
      resumed: { body: resumed.status, percent: resumed.percent },
      stopped: { body: stopped.status, percent: stopped.percent, current: stopped.current },
      replayed: { body: replayed.status, percent: replayed.percent },
    };
  } catch (error) {
    report.scenarios.controls = { error: String(error) };
  }

  try {
    await runScenario('mixedUnsupported', 'hello banana', { sampleMs: 3500 });
  } catch (error) {
    report.scenarios.mixedUnsupported = { error: String(error) };
  }

  try {
    await runScenario('tamil', 'நான் மகிழ்ச்சி', { sampleMs: 4000 });
  } catch (error) {
    report.scenarios.tamil = { error: String(error) };
  }

  try {
    await runScenario('longSentence', 'Good morning, how are you?', { sampleMs: 6500 });
  } catch (error) {
    report.scenarios.longSentence = { error: String(error) };
  }

  try {
    await typeAndTranslate(client, 'How are you?');
    await evaluate(client, 'window.__signBridge.click("Replay")');
    await sleep(700);
    const oneX = await evaluate(client, 'window.__signBridge.read()');
    await evaluate(client, 'window.__signBridge.click("2×")');
    const switched = await evaluate(client, 'window.__signBridge.read()');
    await sleep(700);
    const twoX = await evaluate(client, 'window.__signBridge.read()');
    report.scenarios.speed = {
      oneX: { ms: oneX.positionMs, status: oneX.playbackStatus },
      switched: { ms: switched.positionMs, status: switched.playbackStatus },
      twoX: { ms: twoX.positionMs, status: twoX.playbackStatus, percent: twoX.percent },
    };
  } catch (error) {
    report.scenarios.speed = { error: String(error) };
  }

  const reportPath = process.env.REPORT_PATH ?? 'runtime-report.json';
  writeFileSync(reportPath, JSON.stringify(report, null, 2));

  console.log('RAF probe (ms):', report.rafProbe.join(', '));
  console.log('Console errors:', report.consoleErrors.length);
  for (const [name, scenario] of Object.entries(report.scenarios)) {
    if (scenario.error) {
      console.log(`${name}: ERROR ${scenario.error}`);
      continue;
    }
    if (scenario.samples) {
      const labels = [...new Set(scenario.samples.map((sample) => sample.label))];
      const percents = scenario.samples.map((sample) => sample.percent);
      const statuses = [...new Set(scenario.samples.map((sample) => sample.status))];
      console.log(
        `${name}: ${labels.join(' -> ')} | pct ${percents[0]}..${percents[percents.length - 1]} | statuses ${statuses.join(',')} | final ${scenario.final.status} ${scenario.final.progressText?.[0]}`
      );
    } else {
      console.log(`${name}:`, JSON.stringify(scenario));
    }
  }
  console.log('Full report:', reportPath);

  client.close();
  const failures = Object.values(report.scenarios).filter((scenario) => scenario.error);
  if (failures.length > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
