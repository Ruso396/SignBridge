import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

export type AppIconName =
  | 'mic'
  | 'stop'
  | 'play'
  | 'pause'
  | 'replay'
  | 'trash'
  | 'clear'
  | 'translate'
  | 'check'
  | 'alert'
  | 'info'
  | 'wave'
  | 'chevronRight'
  | 'chevronDown'
  | 'settings'
  | 'history'
  | 'back'
  | 'search'
  | 'send'
  | 'logout'
  | 'plus';

type AppIconProps = {
  name: AppIconName;
  size?: number;
  color: string;
  strokeWidth?: number;
};

export function AppIcon({ name, size = 24, color, strokeWidth = 2 }: AppIconProps) {
  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'mic' && (
        <>
          <Rect x="9" y="3" width="6" height="11" rx="3" {...common} />
          <Path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" {...common} />
          <Line x1="12" y1="18" x2="12" y2="21" {...common} />
          <Line x1="8.5" y1="21" x2="15.5" y2="21" {...common} />
        </>
      )}

      {name === 'stop' && <Rect x="6" y="6" width="12" height="12" rx="2" fill={color} />}

      {name === 'play' && <Path d="M8 5.5v13l11-6.5-11-6.5Z" fill={color} />}

      {name === 'pause' && (
        <>
          <Rect x="7" y="5.5" width="3.5" height="13" rx="1.2" fill={color} />
          <Rect x="13.5" y="5.5" width="3.5" height="13" rx="1.2" fill={color} />
        </>
      )}

      {name === 'replay' && (
        <>
          <Path d="M4.5 10a8 8 0 1 1 1.2 7" {...common} />
          <Path d="M4.5 4.5V10H10" {...common} />
        </>
      )}

      {name === 'trash' && (
        <>
          <Path d="M5 7h14" {...common} />
          <Path d="M9 7V4.5h6V7" {...common} />
          <Path d="M7 7l1 13h8l1-13" {...common} />
          <Line x1="10" y1="10.5" x2="10" y2="16.5" {...common} />
          <Line x1="14" y1="10.5" x2="14" y2="16.5" {...common} />
        </>
      )}

      {name === 'clear' && (
        <>
          <Line x1="6" y1="6" x2="18" y2="18" {...common} />
          <Line x1="18" y1="6" x2="6" y2="18" {...common} />
        </>
      )}

      {name === 'translate' && (
        <>
          <Path d="M4 5h9" {...common} />
          <Path d="M8.5 3v2" {...common} />
          <Path d="M5.5 5c.6 4 2.7 6.5 6 8" {...common} />
          <Path d="M10.5 5c-.6 4-2.7 6.5-6 8" {...common} />
          <Path d="M13 20l3.5-9 3.5 9" {...common} />
          <Path d="M14.2 17h4.6" {...common} />
        </>
      )}

      {name === 'check' && (
        <>
          <Circle cx="12" cy="12" r="9" {...common} />
          <Path d="M7.5 12.3l3 3 6-6.3" {...common} />
        </>
      )}

      {name === 'alert' && (
        <>
          <Path d="M12 3.5L21 20H3L12 3.5Z" {...common} />
          <Line x1="12" y1="9" x2="12" y2="14" {...common} />
          <Circle cx="12" cy="17" r="0.9" fill={color} />
        </>
      )}

      {name === 'info' && (
        <>
          <Circle cx="12" cy="12" r="9" {...common} />
          <Line x1="12" y1="11" x2="12" y2="16" {...common} />
          <Circle cx="12" cy="7.5" r="0.9" fill={color} />
        </>
      )}

      {name === 'wave' && (
        <>
          <Line x1="5" y1="10" x2="5" y2="14" {...common} />
          <Line x1="9" y1="7" x2="9" y2="17" {...common} />
          <Line x1="13" y1="4.5" x2="13" y2="19.5" {...common} />
          <Line x1="17" y1="8" x2="17" y2="16" {...common} />
          <Line x1="21" y1="10.5" x2="21" y2="13.5" {...common} />
        </>
      )}

      {name === 'back' && <Path d="M15 5l-7 7 7 7" {...common} />}

      {name === 'search' && (
        <>
          <Circle cx="11" cy="11" r="6.5" {...common} />
          <Line x1="16" y1="16" x2="20.5" y2="20.5" {...common} />
        </>
      )}

      {name === 'send' && (
        <>
          <Path d="M4.5 11.5L20 4l-7.5 15.5-2-6-6-2Z" {...common} />
          <Line x1="10.5" y1="13.5" x2="20" y2="4" {...common} />
        </>
      )}

      {name === 'logout' && (
        <>
          <Path d="M14 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H14" {...common} />
          <Path d="M17 8.5l3.5 3.5L17 15.5" {...common} />
          <Line x1="20" y1="12" x2="10" y2="12" {...common} />
        </>
      )}

      {name === 'plus' && (
        <>
          <Line x1="12" y1="5" x2="12" y2="19" {...common} />
          <Line x1="5" y1="12" x2="19" y2="12" {...common} />
        </>
      )}

      {name === 'chevronRight' && <Path d="M9 5l7 7-7 7" {...common} />}
      {name === 'chevronDown' && <Path d="M5 9l7 7 7-7" {...common} />}
      {name === 'settings' && (
        <>
          <Circle cx="12" cy="12" r="3" {...common} />
          <Path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-2.6V20a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 6.4 14H6.2v-2.6h.2A1.7 1.7 0 0 0 8 10.4a1.7 1.7 0 0 0-.3-1.9l-.1-.1L9.4 6.6l.1.1A1.7 1.7 0 0 0 11.4 7 1.7 1.7 0 0 0 12.4 5.4v-.2H15v.2A1.7 1.7 0 0 0 16 7a1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2V14H21a1.7 1.7 0 0 0-1.6 1Z" {...common} />
        </>
      )}
      {name === 'history' && (
        <>
          <Path d="M3.5 12a8.5 8.5 0 1 0 2.2-5.7" {...common} />
          <Path d="M3.5 4.5V10h5.5" {...common} />
          <Path d="M12 7v5l3.5 2" {...common} />
        </>
      )}
    </Svg>
  );
}
