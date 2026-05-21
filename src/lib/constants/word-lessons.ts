import type { LetterDefinition, SubLesson, Lesson } from "./lessons";

// ---------------------------------------------------------------------------
// Word definitions — keyed by the exact label string from labels.csv
// The `letter` field holds the exact label (used for AI match comparison)
// All word signs are AI-evaluated so visualOnly is always false
// ---------------------------------------------------------------------------
export const wordDefinitions: Record<string, LetterDefinition> = {
  // GREETINGS (ids 0–9)
  "GOOD MORNING": {
    letter: "GOOD MORNING",
    title: "Good Morning",
    description: "Combine a greeting wave with a rising sun motion, moving your open hand upward from waist to chest level.",
    order: 0,
    visualOnly: false,
  },
  "GOOD AFTERNOON": {
    letter: "GOOD AFTERNOON",
    title: "Good Afternoon",
    description: "Sign 'good' then sweep your flat hand outward at mid-body level to indicate the middle of the day.",
    order: 1,
    visualOnly: false,
  },
  "GOOD EVENING": {
    letter: "GOOD EVENING",
    title: "Good Evening",
    description: "Sign 'good' then lower your curved hand downward, mimicking the setting sun.",
    order: 2,
    visualOnly: false,
  },
  "HELLO": {
    letter: "HELLO",
    title: "Hello",
    description: "Place your flat hand at your forehead and extend it outward in a salute-like wave.",
    order: 3,
    visualOnly: false,
  },
  "HOW ARE YOU": {
    letter: "HOW ARE YOU",
    title: "How Are You",
    description: "Point toward the other person then perform a questioning expression with both palms facing up.",
    order: 4,
    visualOnly: false,
  },
  "IM FINE": {
    letter: "IM FINE",
    title: "I'm Fine",
    description: "Touch your chest with your fingertips then extend your hand outward with a thumbs-up motion.",
    order: 5,
    visualOnly: false,
  },
  "NICE TO MEET YOU": {
    letter: "NICE TO MEET YOU",
    title: "Nice to Meet You",
    description: "Clasp both hands together in front of your chest, nodding slightly as you sign.",
    order: 6,
    visualOnly: false,
  },
  "THANK YOU": {
    letter: "THANK YOU",
    title: "Thank You",
    description: "Touch your chin or lips with the fingertips of a flat hand, then extend your hand outward toward the person.",
    order: 7,
    visualOnly: false,
  },
  "YOURE WELCOME": {
    letter: "YOURE WELCOME",
    title: "You're Welcome",
    description: "Sweep your open hand forward from your chest in a generous, welcoming gesture.",
    order: 8,
    visualOnly: false,
  },
  "SEE YOU TOMORROW": {
    letter: "SEE YOU TOMORROW",
    title: "See You Tomorrow",
    description: "Point to your eyes, then toward the other person, then make the 'tomorrow' sign with your thumb arcing forward.",
    order: 9,
    visualOnly: false,
  },

  // SURVIVAL (ids 10–19)
  "UNDERSTAND": {
    letter: "UNDERSTAND",
    title: "Understand",
    description: "Flick your index finger upward from a closed fist near your temple to indicate a thought clicking into place.",
    order: 10,
    visualOnly: false,
  },
  "DON'T UNDERSTAND": {
    letter: "DON'T UNDERSTAND",
    title: "Don't Understand",
    description: "Sign 'understand' then shake your head and wave your hand in a dismissive 'no' motion.",
    order: 11,
    visualOnly: false,
  },
  "KNOW": {
    letter: "KNOW",
    title: "Know",
    description: "Tap your temple with your fingertips to indicate knowledge stored in the mind.",
    order: 12,
    visualOnly: false,
  },
  "DON'T KNOW": {
    letter: "DON'T KNOW",
    title: "Don't Know",
    description: "Tap your temple, then sweep your hand outward while shrugging your shoulders.",
    order: 13,
    visualOnly: false,
  },
  "NO": {
    letter: "NO",
    title: "No",
    description: "Extend your index and middle fingers, then snap them shut against your thumb in a quick motion.",
    order: 14,
    visualOnly: false,
  },
  "YES": {
    letter: "YES",
    title: "Yes",
    description: "Form a fist and nod it up and down, mimicking a head nodding.",
    order: 15,
    visualOnly: false,
  },
  "WRONG": {
    letter: "WRONG",
    title: "Wrong",
    description: "Make a Y-handshape and tap it against your chin while tilting your head.",
    order: 16,
    visualOnly: false,
  },
  "CORRECT": {
    letter: "CORRECT",
    title: "Correct",
    description: "Stack both index fingers on top of each other to show alignment and correctness.",
    order: 17,
    visualOnly: false,
  },
  "SLOW": {
    letter: "SLOW",
    title: "Slow",
    description: "Drag your dominant hand slowly up the back of your non-dominant hand from fingertips to wrist.",
    order: 18,
    visualOnly: false,
  },
  "FAST": {
    letter: "FAST",
    title: "Fast",
    description: "Snap your index finger forward quickly from an L-shape, indicating speed.",
    order: 19,
    visualOnly: false,
  },

  // NUMBERS (ids 20–29)
  "ONE": {
    letter: "ONE",
    title: "One",
    description: "Hold up your index finger with the other fingers closed into a fist.",
    order: 20,
    visualOnly: false,
  },
  "TWO": {
    letter: "TWO",
    title: "Two",
    description: "Hold up your index and middle fingers with the other fingers closed.",
    order: 21,
    visualOnly: false,
  },
  "THREE": {
    letter: "THREE",
    title: "Three",
    description: "Hold up your thumb, index, and middle fingers with the other fingers closed.",
    order: 22,
    visualOnly: false,
  },
  "FOUR": {
    letter: "FOUR",
    title: "Four",
    description: "Hold up all four fingers extended with the thumb folded across the palm.",
    order: 23,
    visualOnly: false,
  },
  "FIVE": {
    letter: "FIVE",
    title: "Five",
    description: "Open your hand fully with all five fingers spread apart.",
    order: 24,
    visualOnly: false,
  },
  "SIX": {
    letter: "SIX",
    title: "Six",
    description: "Touch your thumb to your pinky finger while keeping the other three fingers extended.",
    order: 25,
    visualOnly: false,
  },
  "SEVEN": {
    letter: "SEVEN",
    title: "Seven",
    description: "Touch your thumb to your ring finger while keeping the other three fingers extended.",
    order: 26,
    visualOnly: false,
  },
  "EIGHT": {
    letter: "EIGHT",
    title: "Eight",
    description: "Touch your thumb to your middle finger while keeping the other three fingers extended.",
    order: 27,
    visualOnly: false,
  },
  "NINE ": {
    letter: "NINE ",
    title: "Nine",
    description: "Touch your thumb to your index finger while keeping the other three fingers extended.",
    order: 28,
    visualOnly: false,
  },
  "TEN": {
    letter: "TEN",
    title: "Ten",
    description: "Hold up both fists with thumbs extended, or shake a thumbs-up hand side to side.",
    order: 29,
    visualOnly: false,
  },

  // CALENDAR — months (ids 30–41)
  "JANUARY": {
    letter: "JANUARY",
    title: "January",
    description: "Fingerspell J-A-N or use the month sign with your dominant hand showing a specific motion.",
    order: 30,
    visualOnly: false,
  },
  "FEBRUARY": {
    letter: "FEBRUARY",
    title: "February",
    description: "Fingerspell F-E-B or perform the month sign associated with February.",
    order: 31,
    visualOnly: false,
  },
  "MARCH": {
    letter: "MARCH",
    title: "March",
    description: "Fingerspell M-A-R or perform the marching movement associated with this month.",
    order: 32,
    visualOnly: false,
  },
  "APRIL": {
    letter: "APRIL",
    title: "April",
    description: "Fingerspell A-P-R or use the abbreviated month handshape.",
    order: 33,
    visualOnly: false,
  },
  "MAY": {
    letter: "MAY",
    title: "May",
    description: "Fingerspell M-A-Y using a fluid three-letter motion.",
    order: 34,
    visualOnly: false,
  },
  "JUNE": {
    letter: "JUNE",
    title: "June",
    description: "Fingerspell J-U-N-E with a smooth continuous motion.",
    order: 35,
    visualOnly: false,
  },
  "JULY": {
    letter: "JULY",
    title: "July",
    description: "Fingerspell J-U-L-Y starting with the J-hook motion.",
    order: 36,
    visualOnly: false,
  },
  "AUGUST": {
    letter: "AUGUST",
    title: "August",
    description: "Fingerspell A-U-G or use the abbreviated handshape for this month.",
    order: 37,
    visualOnly: false,
  },
  "SEPTEMBER": {
    letter: "SEPTEMBER",
    title: "September",
    description: "Fingerspell S-E-P or use the abbreviated month sign.",
    order: 38,
    visualOnly: false,
  },
  "OCTOBER": {
    letter: "OCTOBER",
    title: "October",
    description: "Fingerspell O-C-T or use the abbreviated handshape.",
    order: 39,
    visualOnly: false,
  },
  "NOVEMBER": {
    letter: "NOVEMBER",
    title: "November",
    description: "Fingerspell N-O-V or use the abbreviated month sign.",
    order: 40,
    visualOnly: false,
  },
  "DECEMBER": {
    letter: "DECEMBER",
    title: "December",
    description: "Fingerspell D-E-C or use the abbreviated handshape for this month.",
    order: 41,
    visualOnly: false,
  },

  // CALENDAR — days (ids 42–51)
  "MONDAY": {
    letter: "MONDAY",
    title: "Monday",
    description: "Form an M-handshape and move it in a small circle in front of your body.",
    order: 42,
    visualOnly: false,
  },
  "TUESDAY": {
    letter: "TUESDAY",
    title: "Tuesday",
    description: "Form a T-handshape and move it in a small circle in front of your body.",
    order: 43,
    visualOnly: false,
  },
  "WEDNESDAY": {
    letter: "WEDNESDAY",
    title: "Wednesday",
    description: "Form a W-handshape and move it in a small circle in front of your body.",
    order: 44,
    visualOnly: false,
  },
  "THURSDAY": {
    letter: "THURSDAY",
    title: "Thursday",
    description: "Form a T-H-handshape and move it in a small circle, or use the FSL-specific day sign.",
    order: 45,
    visualOnly: false,
  },
  "FRIDAY": {
    letter: "FRIDAY",
    title: "Friday",
    description: "Form an F-handshape and move it in a small circle in front of your body.",
    order: 46,
    visualOnly: false,
  },
  "SATURDAY": {
    letter: "SATURDAY",
    title: "Saturday",
    description: "Form an S-handshape and move it in a small circle in front of your body.",
    order: 47,
    visualOnly: false,
  },
  "SUNDAY": {
    letter: "SUNDAY",
    title: "Sunday",
    description: "Hold both open hands up with palms facing outward and move them in outward arcs.",
    order: 48,
    visualOnly: false,
  },
  "TODAY": {
    letter: "TODAY",
    title: "Today",
    description: "Drop both flat hands down simultaneously to indicate the present moment.",
    order: 49,
    visualOnly: false,
  },
  "TOMORROW": {
    letter: "TOMORROW",
    title: "Tomorrow",
    description: "Place your thumb on your cheek and arc it forward to show the next day.",
    order: 50,
    visualOnly: false,
  },
  "YESTERDAY": {
    letter: "YESTERDAY",
    title: "Yesterday",
    description: "Place your thumb on your cheek and arc it backward over your shoulder.",
    order: 51,
    visualOnly: false,
  },

  // FAMILY (ids 52–61)
  "FATHER": {
    letter: "FATHER",
    title: "Father",
    description: "Place your open hand on your forehead with the thumb touching, fingers spread upward.",
    order: 52,
    visualOnly: false,
  },
  "MOTHER": {
    letter: "MOTHER",
    title: "Mother",
    description: "Place your open hand on your chin with the thumb touching, fingers spread downward.",
    order: 53,
    visualOnly: false,
  },
  "SON": {
    letter: "SON",
    title: "Son",
    description: "Sign 'boy' then bring your arms together as if cradling a baby.",
    order: 54,
    visualOnly: false,
  },
  "DAUGHTER": {
    letter: "DAUGHTER",
    title: "Daughter",
    description: "Sign 'girl' then bring your arms together as if cradling a baby.",
    order: 55,
    visualOnly: false,
  },
  "GRANDFATHER": {
    letter: "GRANDFATHER",
    title: "Grandfather",
    description: "Sign 'father' then arc your hand forward twice to indicate an older generation.",
    order: 56,
    visualOnly: false,
  },
  "GRANDMOTHER": {
    letter: "GRANDMOTHER",
    title: "Grandmother",
    description: "Sign 'mother' then arc your hand forward twice to indicate an older generation.",
    order: 57,
    visualOnly: false,
  },
  "UNCLE": {
    letter: "UNCLE",
    title: "Uncle",
    description: "Form a U-handshape near the side of your head and shake it slightly.",
    order: 58,
    visualOnly: false,
  },
  "AUNTIE": {
    letter: "AUNTIE",
    title: "Auntie",
    description: "Form an A-handshape near the side of your jaw and shake it slightly.",
    order: 59,
    visualOnly: false,
  },
  "COUSIN": {
    letter: "COUSIN",
    title: "Cousin",
    description: "Form a C-handshape near the side of your head and shake it slightly.",
    order: 60,
    visualOnly: false,
  },
  "PARENTS": {
    letter: "PARENTS",
    title: "Parents",
    description: "Touch your forehead (father) then your chin (mother) in a single fluid motion.",
    order: 61,
    visualOnly: false,
  },

  // RELATIONSHIPS (ids 62–71)
  "BOY": {
    letter: "BOY",
    title: "Boy",
    description: "Grasp the brim of an imaginary cap at your forehead and bring your fingers together.",
    order: 62,
    visualOnly: false,
  },
  "GIRL": {
    letter: "GIRL",
    title: "Girl",
    description: "Trace your thumb down your cheek from your jaw to your chin.",
    order: 63,
    visualOnly: false,
  },
  "MAN": {
    letter: "MAN",
    title: "Man",
    description: "Start with the 'father' sign at the forehead then bring your hand down to your chest.",
    order: 64,
    visualOnly: false,
  },
  "WOMAN": {
    letter: "WOMAN",
    title: "Woman",
    description: "Start with the 'mother' sign at the chin then bring your hand down to your chest.",
    order: 65,
    visualOnly: false,
  },
  "DEAF": {
    letter: "DEAF",
    title: "Deaf",
    description: "Touch your index finger to your ear then to the corner of your mouth, indicating the ears and speech are closed.",
    order: 66,
    visualOnly: false,
  },
  "HARD OF HEARING": {
    letter: "HARD OF HEARING",
    title: "Hard of Hearing",
    description: "Form an H-handshape and move it slightly back and forth near your ear.",
    order: 67,
    visualOnly: false,
  },
  "WEELCHAIR PERSON": {
    letter: "WEELCHAIR PERSON",
    title: "Wheelchair Person",
    description: "Mime pushing wheelchair wheels forward with both fists in circular motions.",
    order: 68,
    visualOnly: false,
  },
  "BLIND": {
    letter: "BLIND",
    title: "Blind",
    description: "Bring two bent fingers toward your eyes as if blocking or covering them.",
    order: 69,
    visualOnly: false,
  },
  "DEAF BLIND": {
    letter: "DEAF BLIND",
    title: "Deaf-Blind",
    description: "Sign 'deaf' then 'blind' in a single connected motion.",
    order: 70,
    visualOnly: false,
  },
  "MARRIED": {
    letter: "MARRIED",
    title: "Married",
    description: "Clasp both hands together with interlocked fingers in front of your chest.",
    order: 71,
    visualOnly: false,
  },

  // COLORS (ids 72–84)
  "BLUE": {
    letter: "BLUE",
    title: "Blue",
    description: "Form a B-handshape and shake your wrist side to side.",
    order: 72,
    visualOnly: false,
  },
  "GREEN": {
    letter: "GREEN",
    title: "Green",
    description: "Form a G-handshape and shake your wrist side to side.",
    order: 73,
    visualOnly: false,
  },
  "RED": {
    letter: "RED",
    title: "Red",
    description: "Brush your index finger downward across your lips, indicating the red color of lips.",
    order: 74,
    visualOnly: false,
  },
  "BROWN": {
    letter: "BROWN",
    title: "Brown",
    description: "Form a B-handshape and slide it down your cheek.",
    order: 75,
    visualOnly: false,
  },
  "BLACK": {
    letter: "BLACK",
    title: "Black",
    description: "Slide your index finger across your forehead from one side to the other.",
    order: 76,
    visualOnly: false,
  },
  "WHITE": {
    letter: "WHITE",
    title: "White",
    description: "Place your open hand on your chest then pull it away while bringing fingers to a point.",
    order: 77,
    visualOnly: false,
  },
  "YELLOW": {
    letter: "YELLOW",
    title: "Yellow",
    description: "Form a Y-handshape and shake your wrist side to side.",
    order: 78,
    visualOnly: false,
  },
  "ORANGE": {
    letter: "ORANGE",
    title: "Orange",
    description: "Squeeze your hand open and closed near your chin as if squeezing an orange.",
    order: 79,
    visualOnly: false,
  },
  "GRAY": {
    letter: "GRAY",
    title: "Gray",
    description: "Interlace your fingers and slide your hands back and forth through each other.",
    order: 80,
    visualOnly: false,
  },
  "PINK": {
    letter: "PINK",
    title: "Pink",
    description: "Form a P-handshape and brush it downward across your lips.",
    order: 81,
    visualOnly: false,
  },
  "VIOLET": {
    letter: "VIOLET",
    title: "Violet",
    description: "Form a V-handshape and shake your wrist side to side.",
    order: 82,
    visualOnly: false,
  },
  "LIGHT": {
    letter: "LIGHT",
    title: "Light",
    description: "Hold your fingers together pointing up then open them like a blooming flower, indicating brightness.",
    order: 83,
    visualOnly: false,
  },
  "DARK": {
    letter: "DARK",
    title: "Dark",
    description: "Cross both arms in front of your face moving them downward and outward to block light.",
    order: 84,
    visualOnly: false,
  },

  // FOOD (ids 85–94)
  "BREAD": {
    letter: "BREAD",
    title: "Bread",
    description: "Slice your non-dominant hand with your dominant hand in a downward sawing motion.",
    order: 85,
    visualOnly: false,
  },
  "EGG": {
    letter: "EGG",
    title: "Egg",
    description: "Mime cracking an egg by bringing two H-handshapes together and breaking them apart.",
    order: 86,
    visualOnly: false,
  },
  "FISH": {
    letter: "FISH",
    title: "Fish",
    description: "Hold your flat hand horizontally and wave it side-to-side like a fish swimming.",
    order: 87,
    visualOnly: false,
  },
  "MEAT": {
    letter: "MEAT",
    title: "Meat",
    description: "Pinch the fleshy area between your thumb and index finger on your non-dominant hand.",
    order: 88,
    visualOnly: false,
  },
  "CHICKEN": {
    letter: "CHICKEN",
    title: "Chicken",
    description: "Form a beak shape with your fingers at your mouth then peck downward toward your non-dominant palm.",
    order: 89,
    visualOnly: false,
  },
  "SPAGHETTI": {
    letter: "SPAGHETTI",
    title: "Spaghetti",
    description: "Extend both pinky fingers and circle them around each other while pulling them apart.",
    order: 90,
    visualOnly: false,
  },
  "RICE": {
    letter: "RICE",
    title: "Rice",
    description: "Mime scooping rice with a spoon toward your mouth in a repeated motion.",
    order: 91,
    visualOnly: false,
  },
  "LONGANISA": {
    letter: "LONGANISA",
    title: "Longanisa",
    description: "Form a curved shape with your index finger and thumb indicating a sausage link.",
    order: 92,
    visualOnly: false,
  },
  "SHRIMP": {
    letter: "SHRIMP",
    title: "Shrimp",
    description: "Curve your index finger to mimic the curved shape of a shrimp.",
    order: 93,
    visualOnly: false,
  },
  "CRAB": {
    letter: "CRAB",
    title: "Crab",
    description: "Form claw shapes with both hands and open-close them like crab claws.",
    order: 94,
    visualOnly: false,
  },

  // DRINKS (ids 95–104)
  "HOT": {
    letter: "HOT",
    title: "Hot",
    description: "Curl your fingers in front of your mouth then twist your hand away as if removing hot food.",
    order: 95,
    visualOnly: false,
  },
  "COLD": {
    letter: "COLD",
    title: "Cold",
    description: "Pull your arms close to your body and shiver with your fists near your shoulders.",
    order: 96,
    visualOnly: false,
  },
  "JUICE": {
    letter: "JUICE",
    title: "Juice",
    description: "Form a J-handshape and mime drinking from a cup while tracing the J.",
    order: 97,
    visualOnly: false,
  },
  "MILK": {
    letter: "MILK",
    title: "Milk",
    description: "Open and close your fist repeatedly as if milking a cow.",
    order: 98,
    visualOnly: false,
  },
  "COFFEE": {
    letter: "COFFEE",
    title: "Coffee",
    description: "Stack your fists and grind them in a circular motion like a coffee grinder.",
    order: 99,
    visualOnly: false,
  },
  "TEA": {
    letter: "TEA",
    title: "Tea",
    description: "Hold your non-dominant hand as a cup and dip your dominant index-and-thumb pinch into it like a tea bag.",
    order: 100,
    visualOnly: false,
  },
  "BEER": {
    letter: "BEER",
    title: "Beer",
    description: "Form a B-handshape and slide it down the side of your mouth.",
    order: 101,
    visualOnly: false,
  },
  "WINE": {
    letter: "WINE",
    title: "Wine",
    description: "Form a W-handshape and circle it in front of your cheek.",
    order: 102,
    visualOnly: false,
  },
  "SUGAR": {
    letter: "SUGAR",
    title: "Sugar",
    description: "Brush your index and middle fingers downward across your chin twice.",
    order: 103,
    visualOnly: false,
  },
  "NO SUGAR": {
    letter: "NO SUGAR",
    title: "No Sugar",
    description: "Sign 'sugar' then cross your forearms in a clear 'X' to negate it.",
    order: 104,
    visualOnly: false,
  },
};

// ---------------------------------------------------------------------------
// Lesson structure — 7 sub-lessons across 105 FSL word signs
// Letters arrays use exact strings from labels.csv (including "NINE " with trailing space)
// ---------------------------------------------------------------------------
export const wordLesson: Lesson = {
  id: "fsl-words",
  title: "Lesson 2: FSL Words",
  description:
    "Learn 105 Filipino Sign Language words across everyday categories, powered by the SignSay AI engine.",
  totalLetters: 105,
  subLessons: [
    {
      id: "2-1",
      number: "2.1",
      title: "Greetings",
      letters: [
        "GOOD MORNING",
        "GOOD AFTERNOON",
        "GOOD EVENING",
        "HELLO",
        "HOW ARE YOU",
        "IM FINE",
        "NICE TO MEET YOU",
        "THANK YOU",
        "YOURE WELCOME",
        "SEE YOU TOMORROW",
      ],
      order: 0,
      family: "Greetings",
      familyDescription: "Essential greeting signs for everyday social interaction.",
    },
    {
      id: "2-2",
      number: "2.2",
      title: "Survival Signs",
      letters: [
        "UNDERSTAND",
        "DON'T UNDERSTAND",
        "KNOW",
        "DON'T KNOW",
        "NO",
        "YES",
        "WRONG",
        "CORRECT",
        "SLOW",
        "FAST",
      ],
      order: 1,
      family: "Survival",
      familyDescription: "Critical signs for communication clarity and immediate needs.",
    },
    {
      id: "2-3",
      number: "2.3",
      title: "Numbers",
      letters: ["ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE ", "TEN"],
      order: 2,
      family: "Numbers",
      familyDescription: "Counting signs from one to ten.",
    },
    {
      id: "2-4",
      number: "2.4",
      title: "Calendar & Days",
      letters: [
        "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
        "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
        "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY",
        "SATURDAY", "SUNDAY", "TODAY", "TOMORROW", "YESTERDAY",
      ],
      order: 3,
      family: "Time & Calendar",
      familyDescription: "Month and day signs for scheduling and time references.",
    },
    {
      id: "2-5",
      number: "2.5",
      title: "Family & Relationships",
      letters: [
        "FATHER", "MOTHER", "SON", "DAUGHTER", "GRANDFATHER", "GRANDMOTHER",
        "UNCLE", "AUNTIE", "COUSIN", "PARENTS",
        "BOY", "GIRL", "MAN", "WOMAN", "DEAF", "HARD OF HEARING",
        "WEELCHAIR PERSON", "BLIND", "DEAF BLIND", "MARRIED",
      ],
      order: 4,
      family: "People",
      familyDescription: "Signs for family members and relationship descriptors.",
    },
    {
      id: "2-6",
      number: "2.6",
      title: "Colors",
      letters: [
        "BLUE", "GREEN", "RED", "BROWN", "BLACK", "WHITE",
        "YELLOW", "ORANGE", "GRAY", "PINK", "VIOLET", "LIGHT", "DARK",
      ],
      order: 5,
      family: "Colors",
      familyDescription: "Signs for common colors used in everyday description.",
    },
    {
      id: "2-7",
      number: "2.7",
      title: "Food & Drinks",
      letters: [
        "BREAD", "EGG", "FISH", "MEAT", "CHICKEN", "SPAGHETTI",
        "RICE", "LONGANISA", "SHRIMP", "CRAB",
        "HOT", "COLD", "JUICE", "MILK", "COFFEE",
        "TEA", "BEER", "WINE", "SUGAR", "NO SUGAR",
      ],
      order: 6,
      family: "Food & Beverages",
      familyDescription: "Common food and drink vocabulary for everyday life.",
    },
  ],
};

// ---------------------------------------------------------------------------
// Helper functions — mirror the pattern from lessons.ts
// ---------------------------------------------------------------------------

export function getWordSubLesson(id: string): SubLesson | null {
  return wordLesson.subLessons.find((sl) => sl.id === id) ?? null;
}

export function getWordDefinition(word: string): LetterDefinition | null {
  return wordDefinitions[word] ?? null;
}

export function getNextWordSubLesson(currentId: string): SubLesson | null {
  const idx = wordLesson.subLessons.findIndex((sl) => sl.id === currentId);
  if (idx === -1 || idx >= wordLesson.subLessons.length - 1) return null;
  return wordLesson.subLessons[idx + 1];
}

export function getAllWords(): string[] {
  return wordLesson.subLessons.flatMap((sl) => sl.letters);
}

export function getWordSubLessonForWord(word: string): SubLesson | null {
  return wordLesson.subLessons.find((sl) => sl.letters.includes(word)) ?? null;
}
