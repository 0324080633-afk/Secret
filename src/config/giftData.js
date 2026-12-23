/* ==========================================================================
   Gift Content & Chapter Schedule Config
   --------------------------------------------------------------------------
   All unlock timestamps use explicit GMT/UTC (Ghana time) in 2026.
   ========================================================================== */

export const GIFT_DATA = {
  recipientName: 'Comfort',

  hub: {
    eyebrow: 'a little something, for Comfort',
    title: 'Three Chapters',
    subtitle: 'Each chapter opens at midnight Ghana time (UTC) and stays open forever.',
  },

  chapters: [
    {
      id: 'birthday',
      order: 'Chapter I',
      dateLabel: '24 Dec',
      title: 'Birthday',
      subtitle: 'Draw the bow and watch the heart tree bloom.',
      unlockUtc: '2026-12-24T00:00:00Z',
      themeColor: '#f7e7dc',
      content: {
        eyebrow: 'for Comfort',
        headlineTop: 'Happy',
        headlineBottom: 'Birthday',
        wishEyebrow: 'for Comfort, on your day',
        wishTitle: 'Happy Birthday',
        message:
          "Happy birthday, Comfort. You walked into my life looking that good and expected me to stay calm? Impossible. You're my favourite smile, my sweetest distraction and the person I want to tell everything to. Today is all about you, and yes, you owe me a kiss for being this adorable.",
      },
    },
    {
      id: 'christmas',
      order: 'Chapter II',
      dateLabel: '25 Dec',
      title: 'Christmas',
      subtitle: 'Light the tree of hearts and open your gift.',
      unlockUtc: '2026-12-25T00:00:00Z',
      themeColor: '#efe1da',
      content: {
        eyebrow: '25 December · for Comfort',
        title: 'Merry Christmas',
        treeHint: 'Tap the tree to light the hearts',
        giftHint: 'Tap the gift box to open',
        message:
          "Merry Christmas, Comfort. I checked under every tree and nothing there compares to you. You make ordinary days feel warm and special. I don't need mistletoe as an excuse to kiss you, but I'll happily take it.",
      },
    },
    {
      id: 'anniversary',
      order: 'Chapter III',
      dateLabel: '26 Dec',
      title: 'Anniversary',
      subtitle: 'Six years of photos, memories, and a letter at the end.',
      unlockUtc: '2026-12-26T00:00:00Z',
      themeColor: '#f5e4dc',
      content: {
        eyebrow: '26 December · 6 Years',
        title: 'Happy Anniversary',
        years: 6,
        subtitle: 'Six years of us, Comfort — and every moment still ahead.',
        memories: [
          {
            date: 'Memory I',
            caption: '',
            photo: './photos/memory-1.jpg',
            pos: '50% 18%',
            alt: 'Comfort and me smiling together',
          },
          {
            date: 'Memory II',
            caption: '',
            photo: './photos/memory-2.jpg',
            pos: '50% 20%',
            alt: 'A quiet moment face to face',
          },
          {
            date: 'Memory III',
            caption: '',
            photo: './photos/memory-3.jpg',
            pos: '50% 55%',
            alt: 'Portrait of Comfort',
          },
          {
            date: 'Memory IV',
            caption: '',
            photo: './photos/memory-4.jpg',
            pos: '50% 55%',
            alt: 'Smiling together under palm trees',
          },
          {
            date: 'Memory V',
            caption: '',
            photo: './photos/memory-5.jpg',
            pos: '50% 88%',
            alt: 'Sitting together under the palm gazebo',
          },
          {
            date: 'Memory VI',
            caption: '',
            photo: './photos/memory-6.jpg',
            pos: '50% 28%',
            alt: 'Hugging in a mirror selfie',
          },
        ],
        letterHeading: 'A Letter for You',
        letter:
          "Happy anniversary, my Comfort. After all this time, you still give me butterflies, and you still look at me like you know it. Thank you for your love, your patience and every laugh we've shared. I'd choose you again, every single time. Now come here, I'm not done loving you.",
        letterSignOff: 'Always yours',
      },
    },
  ],
};

export function getChapterById(id) {
  return GIFT_DATA.chapters.find((ch) => ch.id === id) || null;
}
