import type { PhraseEntry, SignId, TextLanguage } from '@/types/sign';

const p = (
  signs: SignId[],
  phrases: string[],
  language: TextLanguage = 'en'
): PhraseEntry => ({ signs, phrases, language });

/**
 * Phrase-first sentence rules.
 *
 * Longest match wins, so a phrase such as "good morning" is preferred over the
 * individual GOOD and MORNING signs. Multi-word aliases declared on a sign are
 * also converted into phrase rules automatically by the translation service.
 *
 * The order of signs is a practical ISL-style gloss order (topic/object before
 * the action where it reads naturally), not English word order and not a claim
 * of full ISL grammar.
 */
export const PHRASE_DICTIONARY: PhraseEntry[] = [
  // Greetings
  p(['GOOD', 'MORNING'], ['good morning', 'gud morning', 'goodmorning']),
  p(['GOOD', 'AFTERNOON'], ['good afternoon', 'gud afternoon', 'goodafternoon']),
  p(['GOOD', 'EVENING'], ['good evening', 'gud evening', 'goodevening']),
  p(['GOOD', 'NIGHT'], ['good night', 'gud night', 'goodnight']),
  p(['HI', 'HOW', 'YOU'], ['hi how are you', 'hello how are you', 'hey how are you']),
  p(
    ['HOW', 'YOU'],
    [
      'how are you',
      'how are you doing',
      'how do you do',
      'how r u',
      'how are u',
      'how you doing',
      'hows it going',
      'epdi irukeenga',
      'eppadi irukaya',
      'eppadi irukeenga',
      'epdi irukka',
      'எப்படி இருக்க',
      'எப்படி இருக்கிறாய்',
      'எப்படி இருக்கிறீர்கள்',
    ]
  ),
  p(
    ['YOU', 'FINE'],
    [
      'are you okay',
      'are you ok',
      'are you fine',
      'are you alright',
      'you okay',
      'you ok',
      'you fine',
      'are you well',
      'nalla irukaya',
      'nalla irukiya',
      'nalla irukeenga',
      'nalla irukingala',
      'sowkiyama',
      'நீ நலமா',
      'நலமா',
    ]
  ),
  p(
    ['I', 'FINE'],
    [
      'i am fine',
      'i am okay',
      'i am ok',
      'i am good',
      'im fine',
      'im okay',
      'im ok',
      'i fine',
      'i okay',
      'naan nalla irukken',
      'naan sowkiyam',
      'naan nalam',
      'நான் நலம்',
      'நான் நன்றாக இருக்கிறேன்',
      'நான் சௌக்கியம்',
    ]
  ),
  p(
    ['I', 'BAD'],
    [
      'i am not fine',
      'i am not okay',
      'im not fine',
      'im not okay',
      'i am bad',
      'im bad',
      'naan nalla illa',
      'நான் நல்லா இல்லை',
    ]
  ),
  p(
    ['GOODBYE'],
    ['goodbye', 'bye bye', 'see you', 'see you later', 'see you soon', 'poi varen', 'poitu varen', 'போய் வருகிறேன்']
  ),
  p(['HELLO'], ['nice to meet you', 'pleased to meet you']),
  p(['GOOD'], ['good day']),

  // Courtesy
  p(
    ['THANK_YOU'],
    [
      'thank you',
      'thank u',
      'thanks',
      'thanks a lot',
      'many thanks',
      'thank you so much',
      'thank you very much',
      'thanks so much',
      'nandri',
      'romba nandri',
      'நன்றி',
      'ரொம்ப நன்றி',
    ]
  ),
  p(['THANK_YOU', 'HELP'], ['thank you for your help', 'thanks for your help']),
  p(
    ['PLEASE', 'HELP', 'ME'],
    [
      'please help me',
      'can you help me',
      'could you help me',
      'help me please',
      'please help',
      'dayavuseithu udhavi',
      'thayavuseithu udhavi',
      'தயவுசெய்து உதவுங்கள்',
      'தயவுசெய்து எனக்கு உதவுங்கள்',
    ]
  ),
  p(['HELP', 'ME'], ['help me', 'udhavi kudu', 'udavi kudu', 'எனக்கு உதவி செய்']),
  p(['I', 'HELP', 'NEED'], ['i need help', 'i want help', 'i need your help']),
  p(
    ['HELP', 'ME', 'NEED'],
    [
      'enakku udhavi venum',
      'enakku udavi venum',
      'enakku uthavi venum',
      'enakku help venum',
      'எனக்கு உதவி வேண்டும்',
    ]
  ),
  p(['PLEASE'], ['excuse me', 'pardon me', 'sorry to disturb you']),
  p(
    ['SORRY'],
    ['i am sorry', 'im sorry', 'sorry', 'mannichukko', 'mannikavum', 'மன்னிக்கவும்', 'மன்னிப்பு']
  ),
  p(
    ['FINE'],
    [
      'no problem',
      'its okay',
      'it is okay',
      'all good',
      'that is okay',
      'thats okay',
      'paravayillai',
      'பரவாயில்லை',
    ]
  ),

  // Introductions
  p(
    ['YOU', 'NAME', 'WHAT'],
    [
      'what is your name',
      'whats your name',
      'what is ur name',
      'whats ur name',
      'your name what',
      'un peru enna',
      'un peyar enna',
      'unga peru enna',
      'ungal peru enna',
      'உன் பெயர் என்ன',
      'உங்கள் பெயர் என்ன',
    ]
  ),
  p(['MY', 'NAME'], ['my name is', 'my name', 'en peru', 'en peyar', 'என் பெயர்']),
  p(['MY', 'NAME', 'WHAT'], ['what is my name', 'en peru enna', 'என் பெயர் என்ன']),

  // Feelings and health
  p(
    ['I', 'HAPPY'],
    [
      'i am happy',
      'im happy',
      'i happy',
      'naan happy',
      'naan santhosham',
      'naan santosham',
      'naan mahizhchi',
      'naan magizhchi',
      'நான் மகிழ்ச்சி',
      'நான் சந்தோஷம்',
    ]
  ),
  p(
    ['I', 'SAD'],
    [
      'i am sad',
      'im sad',
      'i sad',
      'naan sad',
      'naan varutham',
      'naan varuththam',
      'naan sogam',
      'நான் வருத்தம்',
      'நான் சோகம்',
    ]
  ),
  p(
    ['I', 'TIRED'],
    [
      'i am tired',
      'im tired',
      'i tired',
      'naan tired',
      'naan kalaipu',
      'enakku kalaipu',
      'நான் சோர்வாக இருக்கிறேன்',
      'எனக்கு களைப்பு',
    ]
  ),
  p(
    ['I', 'SICK'],
    [
      'i am sick',
      'im sick',
      'i sick',
      'naan sick',
      'enakku udambu sari illa',
      'enakku udambu sariyilla',
      'நான் உடம்பு சரியில்லை',
      'எனக்கு உடம்பு சரியில்லை',
    ]
  ),
  p(
    ['I', 'ANGRY'],
    [
      'i am angry',
      'im angry',
      'i angry',
      'naan kovam',
      'enakku kovam',
      'naan kobam',
      'நான் கோபமாக இருக்கிறேன்',
      'எனக்கு கோபம்',
    ]
  ),
  p(
    ['I', 'AFRAID'],
    [
      'i am afraid',
      'im afraid',
      'i afraid',
      'naan bayam',
      'enakku bayam',
      'naan payam',
      'நான் பயப்படுகிறேன்',
      'எனக்கு பயம்',
    ]
  ),
  p(
    ['I', 'HUNGRY'],
    [
      'i am hungry',
      'im hungry',
      'i hungry',
      'enakku pasikuthu',
      'enakku pasi',
      'pasikuthu',
      'naan pasi',
      'எனக்கு பசிக்கிறது',
      'எனக்கு பசி',
    ]
  ),
  p(
    ['I', 'THIRSTY'],
    [
      'i am thirsty',
      'im thirsty',
      'i thirsty',
      'enakku thanni vekkuthu',
      'enakku thagam',
      'enakku thaagam',
      'thanni vekkuthu',
      'எனக்கு தாகம்',
      'எனக்கு தாகமாக இருக்கிறது',
    ]
  ),
  p(
    ['I', 'PAIN'],
    ['i am in pain', 'i have pain', 'i feel pain', 'enakku vali', 'enakku valikuthu', 'நான் வலியில் இருக்கிறேன்']
  ),
  p(['ME', 'PAIN'], ['it hurts', 'valikuthu', 'எனக்கு வலிக்கிறது']),
  p(
    ['I', 'LOVE', 'YOU'],
    [
      'i love you',
      'i love u',
      'naan unna kaadhalikkiren',
      'naan unnai kadhalikkiren',
      'naan unna kadhalikkiren',
      'நான் உன்னை காதலிக்கிறேன்',
    ]
  ),

  // Needs and requests
  p(
    ['I', 'WATER', 'NEED'],
    [
      'i need water',
      'i want water',
      'i need some water',
      'i want some water',
      'enakku thanni venum',
      'enakku thanni vendum',
      'thanni venum',
      'எனக்கு தண்ணீர் வேண்டும்',
    ]
  ),
  p(['WATER', 'GIVE'], ['give me water', 'thanni kudu', 'thanni kudunga', 'தண்ணீர் கொடுங்கள்']),
  p(['WATER', 'PLEASE'], ['water please', 'thanni please', 'தயவுசெய்து தண்ணீர்']),
  p(
    ['I', 'FOOD', 'NEED'],
    ['i need food', 'i want food', 'enakku saapadu venum', 'enakku saapadu vendum', 'சாப்பாடு வேண்டும்']
  ),
  p(
    ['I', 'DOCTOR', 'NEED'],
    [
      'i need a doctor',
      'i want a doctor',
      'enakku doctor venum',
      'enakku maruthuvar venum',
      'எனக்கு டாக்டர் வேண்டும்',
      'எனக்கு மருத்துவர் வேண்டும்',
    ]
  ),
  p(['PHONE', 'DOCTOR'], ['call the doctor', 'doctor call', 'doctor phone', 'டாக்டரை அழைக்கவும்']),
  p(
    ['I', 'MEDICINE', 'NEED'],
    ['i need medicine', 'enakku marundhu venum', 'marundhu venum', 'எனக்கு மருந்து வேண்டும்']
  ),
  p(
    ['I', 'GO', 'HOME', 'NEED'],
    [
      'i need to go home',
      'i want to go home',
      'i want to go to home',
      'naan veetuku poga venum',
      'naan veetuku poganum',
      'veetuku poga venum',
      'நான் வீட்டிற்கு போக வேண்டும்',
    ]
  ),
  p(
    ['I', 'GO', 'HOME'],
    [
      'i am going home',
      'im going home',
      'i go home',
      'naan veetuku poren',
      'naan veetuku pooren',
      'நான் வீட்டிற்கு போகிறேன்',
    ]
  ),
  p(['GO', 'HOME'], ['go home', 'veetuku po', 'veetuku ponga', 'வீட்டிற்கு போ']),
  p(
    ['I', 'GO', 'SCHOOL'],
    [
      'i am going to school',
      'im going to school',
      'i go to school',
      'naan school poren',
      'naan pallikoodam poren',
      'நான் பள்ளிக்கூடம் போகிறேன்',
      'நான் பள்ளிக்கு போகிறேன்',
    ]
  ),
  p(
    ['I', 'GO', 'WORK'],
    [
      'i am going to work',
      'im going to work',
      'i go to work',
      'naan velai poren',
      'naan velaiku poren',
      'naan velaikku poren',
      'நான் வேலைக்கு போகிறேன்',
    ]
  ),
  p(['I', 'HOME'], ['i am at home', 'im at home', 'i am home', 'naan veetla irukken', 'நான் வீட்டில் இருக்கிறேன்']),
  p(
    ['I', 'SLEEP', 'NEED'],
    ['i want to sleep', 'i need to sleep', 'naan thoonga venum', 'enakku thoongum', 'நான் தூங்க வேண்டும்']
  ),
  p(['I', 'SLEEP'], ['i am sleeping', 'im sleeping', 'naan thoonguren', 'நான் தூங்குகிறேன்']),
  p(['I', 'COME'], ['i am coming', 'im coming', 'naan varen', 'i will come', 'நான் வருகிறேன்']),
  p(['I', 'GO'], ['i am going', 'im going', 'i will go', 'naan poren', 'நான் போகிறேன்']),
  p(['I', 'HELP', 'CAN'], ['i can help you', 'i can help', 'naan udhavi seiya mudiyum']),
  p(
    ['I', 'HELP', 'CAN', 'NO'],
    ['i cannot help', 'i cant help', 'i can not help', 'naan udhavi seiya mudiyala']
  ),
  p(['YOU', 'COME', 'CAN'], ['can you come', 'can you come here', 'varuva', 'varuveenga', 'நீ வருவாயா']),

  // Questions and places
  p(
    ['YOU', 'WHERE'],
    [
      'where are you',
      'where r u',
      'where are u',
      'nee enga',
      'ni enga',
      'enga irukka',
      'enge irukka',
      'enga irukeenga',
      'nee enga irukka',
      'நீ எங்கே இருக்கிறாய்',
      'நீ எங்கே',
    ]
  ),
  p(
    ['YOU', 'WHERE', 'GO'],
    [
      'where are you going',
      'where r u going',
      'where do you go',
      'nee enga pora',
      'ni enga pora',
      'enga pora',
      'enge pora',
      'enga poreenga',
      'நீ எங்கே போகிறாய்',
    ]
  ),
  p(
    ['HOSPITAL', 'WHERE'],
    ['where is the hospital', 'where is hospital', 'hospital where', 'maruthuvamani enga', 'hospital enga', 'மருத்துவமனை எங்கே']
  ),
  p(
    ['DOCTOR', 'WHERE'],
    ['where is the doctor', 'where is doctor', 'doctor where', 'doctor enga', 'maruthuvar enga', 'டாக்டர் எங்கே']
  ),
  p(
    ['BATHROOM', 'WHERE'],
    [
      'where is the bathroom',
      'where is bathroom',
      'bathroom where',
      'toilet where',
      'bathroom enga',
      'toilet enga',
      'kakkus enga',
      'kazhivaraai enga',
      'கழிப்பறை எங்கே',
      'டாய்லெட் எங்கே',
    ]
  ),
  p(
    ['SCHOOL', 'WHERE'],
    [
      'where is the school',
      'where is school',
      'school where',
      'school enga',
      'pallikoodam enga',
      'palli enga',
      'பள்ளிக்கூடம் எங்கே',
      'பள்ளி எங்கே',
    ]
  ),
  p(
    ['MARKET', 'WHERE'],
    [
      'where is the market',
      'where is market',
      'market where',
      'market enga',
      'kadai enga',
      'sandhai enga',
      'கடை எங்கே',
      'சந்தை எங்கே',
    ]
  ),
  p(['BUS', 'WHERE'], ['where is the bus', 'where is bus', 'bus where', 'bus enga', 'பஸ் எங்கே']),
  p(
    ['TRAIN', 'WHERE'],
    ['where is the train', 'where is train', 'train where', 'train enga', 'rayil enga', 'ரயில் எங்கே']
  ),
  p(['HOME', 'WHERE'], ['where is home', 'where is your home', 'veedu enga', 'un veedu enga', 'வீடு எங்கே']),
  p(
    ['WHAT', 'YOU', 'DO'],
    [
      'what are you doing',
      'what do you do',
      'what r u doing',
      'enna panra',
      'enna panringa',
      'enna seira',
      'enna seiringa',
      'நீ என்ன செய்கிறாய்',
    ]
  ),
  p(['WHAT'], ['what is this', 'what is that', 'what is it', 'itha enna', 'athu enna', 'ithu enna', 'இது என்ன', 'அது என்ன']),
  p(
    ['TIME', 'WHAT'],
    ['what is the time', 'what time is it', 'time enna', 'neram enna', 'mani enna', 'நேரம் என்ன']
  ),
  p(
    ['WHEN', 'COME', 'YOU'],
    [
      'when are you coming',
      'when will you come',
      'when are you coming home',
      'eppo varuva',
      'eppo varuveenga',
      'eppo varuvinga',
      'நீ எப்போது வருவாய்',
    ]
  ),
  p(
    ['WHEN', 'GO', 'YOU'],
    ['when are you going', 'when will you go', 'eppo pora', 'eppo poreenga', 'நீ எப்போது போவாய்']
  ),
  p(['WHY', 'YOU', 'SAD'], ['why are you sad', 'why sad', 'yen sad', 'yen varutham', 'ஏன் வருத்தம்']),
  p(['WHY', 'YOU', 'ANGRY'], ['why are you angry', 'why angry', 'yen kovam', 'ஏன் கோபம்']),
  p(['WHY'], ['why', 'yen', 'yenn', 'ethukku', 'edhukku', 'ethuku', 'ஏன்', 'எதற்கு']),
  p(['WHO'], ['who is this', 'who is that', 'who', 'yaaru', 'yaru', 'yaar', 'யார்']),
  p(['HOW'], ['how many', 'evlo', 'evvalavu', 'ethanai', 'எவ்வளவு']),

  // Time
  p(['TODAY', 'MORNING'], ['this morning', 'innaiku kaalai', 'இன்று காலை']),
  p(['TOMORROW', 'MORNING'], ['tomorrow morning', 'naalai kaalai', 'நாளை காலை']),
  p(['TODAY'], ['today', 'innaiku', 'innaikku', 'indru', 'இன்று']),
  p(['TOMORROW'], ['tomorrow', 'naalai', 'naaliku', 'naalaikku', 'நாளை']),
  p(['YESTERDAY'], ['yesterday', 'nethu', 'netru', 'நேற்று']),
  p(['TIME'], ['time', 'neram', 'நேரம்']),

  // People
  p(['MY', 'MOTHER'], ['my mother', 'en amma', 'en thaai', 'என் அம்மா']),
  p(['MY', 'FATHER'], ['my father', 'en appa', 'en thanthai', 'என் அப்பா']),
  p(['MY', 'BROTHER'], ['my brother', 'en thambi', 'en annan', 'en anna', 'என் தம்பி', 'என் அண்ணன்']),
  p(['MY', 'SISTER'], ['my sister', 'en akka', 'en thangai', 'en thangachi', 'என் அக்கா', 'என் தங்கை']),
  p(['MY', 'CHILD'], ['my child', 'en kuzhandhai', 'en pillai', 'என் குழந்தை']),
  p(['MY', 'FRIEND'], ['my friend', 'en nanban', 'en nanba', 'en thozhan', 'என் நண்பன்']),
  p(['MY', 'FAMILY'], ['my family', 'en kudumbam', 'en family', 'என் குடும்பம்']),
  p(['YOU', 'MOTHER'], ['your mother', 'un amma', 'unga amma', 'உன் அம்மா']),
  p(['YOU', 'FATHER'], ['your father', 'un appa', 'unga appa', 'உன் அப்பா']),
  p(['YOU', 'FRIEND'], ['your friend', 'un nanban', 'unga nanban', 'உன் நண்பன்']),
  p(['MOTHER'], ['mother', 'mom', 'mummy', 'amma', 'ammaa', 'thaai', 'அம்மா']),
  p(['FATHER'], ['father', 'dad', 'daddy', 'appa', 'appaa', 'thanthai', 'அப்பா']),
  p(['BROTHER'], ['brother', 'thambi', 'annan', 'தம்பி', 'அண்ணன்']),
  p(['SISTER'], ['sister', 'akka', 'thangai', 'அக்கா', 'தங்கை']),
  p(['CHILD'], ['child', 'kid', 'baby', 'kuzhandhai', 'pillai', 'குழந்தை']),
  p(['TEACHER'], ['teacher', 'aasiriyar', 'asiriyar', 'ஆசிரியர்']),
  p(['FRIEND'], ['friend', 'nanban', 'nanba', 'நண்பன்']),
  p(['FAMILY'], ['family', 'kudumbam', 'குடும்பம்']),

  // Objects, places, transport
  p(['MY', 'PHONE'], ['my phone', 'en phone', 'என் போன்']),
  p(['PHONE'], ['phone', 'mobile', 'call', 'tholaipesi', 'தொலைபேசி']),
  p(['MONEY'], ['money', 'cash', 'panam', 'kaasu', 'பணம்']),
  p(['BOOK'], ['book', 'pusthakam', 'puththakam', 'புத்தகம்']),
  p(['MEDICINE'], ['medicine', 'marundhu', 'marundu', 'மருந்து']),
  p(['BUS'], ['bus', 'bussu', 'பஸ்']),
  p(['TRAIN'], ['train', 'rayil', 'ரயில்']),
  p(['SCHOOL'], ['school', 'pallikoodam', 'palli', 'பள்ளி']),
  p(['MARKET'], ['market', 'kadai', 'sandhai', 'கடை']),
  p(['BATHROOM'], ['bathroom', 'toilet', 'kakkus', 'kazhivaraai', 'கழிப்பறை']),
  p(['WORK'], ['work', 'job', 'velai', 'வேலை']),
  p(['DOCTOR'], ['doctor', 'maruthuvar', 'மருத்துவர்']),
  p(['HOSPITAL'], ['hospital', 'maruthuvamani', 'மருத்துவமனை']),

  // Commands and everyday actions
  p(['WAKE'], ['wake up', 'ezhundhiru', 'ezhunthiru', 'எழுந்திரு']),
  p(['SIT'], ['sit down', 'please sit', 'ukkaaru', 'ukkaarunga', 'உட்கார்']),
  p(['STAND'], ['stand up', 'nillu', 'nillunga', 'நில்']),
  p(['COME'], ['come here', 'vaa', 'vaanga', 'ingu vaa', 'இங்கே வா']),
  p(['PLEASE', 'COME'], ['please come', 'dayavuseithu vaa', 'தயவுசெய்து வா']),
  p(['PLEASE', 'STOP'], ['please stop', 'stop please', 'தயவுசெய்து நிறுத்து']),
  p(['STOP'], ['stop', 'niruthu', 'niruthunga', 'நிறுத்து']),
  p(['PLEASE', 'WAIT'], ['please wait', 'wait please', 'தயவுசெய்து காத்திரு']),
  p(['WAIT'], ['wait', 'kathiru', 'kaathiru', 'kathirunga', 'காத்திரு']),
  p(['OPEN'], ['open the door', 'open door', 'thiru', 'thiranga', 'திற']),
  p(['CLOSE'], ['close the door', 'close door', 'moodu', 'moodunga', 'மூடு']),
  p(['GIVE'], ['give me', 'kudu', 'kudunga', 'kodu', 'கொடு']),
  p(['TAKE'], ['take it', 'edu', 'edunga', 'eduthu', 'எடு']),
  p(['SEE'], ['look here', 'paar', 'parunga', 'paaru', 'பார்']),
  p(['LISTEN'], ['listen to me', 'kelu', 'kelunga', 'கேள்']),
  p(['SPEAK'], ['tell me', 'sollu', 'sollunga', 'pesu', 'சொல்']),
  p(['FOOD'], ['eat food', 'saapdu', 'saapadu', 'சாப்பிடு']),
  p(['WATER'], ['drink water', 'thanni kudi', 'தண்ணீர் குடி']),
  p(['SLEEP'], ['sleep', 'thoongu', 'தூங்கு']),
  p(['WALK'], ['walk', 'nadai', 'nada', 'நட']),
  p(['RUN'], ['run', 'odu', 'odunga', 'ஓடு']),
  p(['WORK'], ['working', 'velai sey', 'வேலை செய்']),

  // Understanding
  p(['I', 'UNDERSTAND'], ['i understand', 'i understood', 'naan purinjiten', 'enakku puriyum', 'நான் புரிந்து கொள்கிறேன்']),
  p(['UNDERSTAND'], ['understand', 'puriyum', 'puriyuthu', 'purinthathu', 'புரிகிறது']),
  p(
    ['I', 'UNDERSTAND', 'NO'],
    [
      'i do not understand',
      'i dont understand',
      "i don't understand",
      'i did not understand',
      'naan puriyala',
      'enakku puriyala',
      'enakku puriyavillai',
      'நான் புரிந்து கொள்ளவில்லை',
      'எனக்கு புரியவில்லை',
    ]
  ),
  p(['UNDERSTAND', 'NO'], ['puriyala', 'puriyavillai', 'புரியவில்லை']),
  p(['I', 'KNOW'], ['i know', 'naan theriyum', 'enakku theriyum', 'எனக்கு தெரியும்']),
  p(['KNOW'], ['know', 'theriyum', 'teriyum', 'theriyuthu', 'தெரியும்']),
  p(
    ['I', 'KNOW', 'NO'],
    [
      'i do not know',
      'i dont know',
      "i don't know",
      'i did not know',
      'enakku theriyala',
      'enakku theriyavillai',
      'theriyala',
      'எனக்கு தெரியவில்லை',
    ]
  ),
  p(['KNOW', 'NO'], ['theriyala', 'theriyavillai', 'தெரியவில்லை']),
  p(['YOU', 'UNDERSTAND'], ['do you understand', 'did you understand', 'puriyuma', 'எனக்கு புரிகிறதா']),
  p(['YOU', 'KNOW'], ['do you know', 'did you know', 'theriyuma', 'எனக்கு தெரியுமா']),

  // Short responses
  p(['YES'], ['yes', 'yeah', 'yep', 'okay', 'ok', 'aama', 'aamaa', 'seri', 'sari', 'ஆம்', 'சரி']),
  p(['NO'], ['no', 'nope', 'illa', 'illai', 'vendam', 'இல்லை', 'வேண்டாம்']),
];

export const PHRASE_COUNT = PHRASE_DICTIONARY.reduce(
  (total, entry) => total + entry.phrases.length,
  0
);
