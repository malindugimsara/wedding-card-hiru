// Central wedding configuration — change names, dates, venues here.
export const wedding = {
  bride: { en: "Hinushi", si: "හිනුෂි" },
  groom: { en: "Pubudu", si: "පුබුදු" },
  brideParents: {
    en: "Daughter of Mr. Gamini & Mrs. Gayani",
    si: "ගාමිණී මහතාගේ සහ ගයානි මහත්මියගේ ආදරණීය දියණිය",
  },
  groomParents: {
    en: "Son of Mr. Herath & Mrs. Chandani",
    si: "හේරත් මහතාගේ සහ චාන්දනී මහත්මියගේ ආදරණීය පුත්",
  },
  // 04 March 2027, Poruwa Ceremony at 10:48 AM (Sri Lanka time)
  date: new Date("2027-03-04T10:48:00+05:30"),
  hashtag: "#PubuduAndHinushi2027",

  invitationHeader: { en: "Together with our families", si: "ශ්‍රී  සුබ  මංගලම්" },
  invitationWording: {
    en: "Request the honour of your presence",
    si: "සමග අතිනත ගැනීමේ ප්‍රීතිය නිමිත්තෙන් ඔබට කෙරෙන සුහද ඇරයුමයි.",
  },
  invitedBy: {
    en: "To their wedding ceremony.",
    si: "ඔවුන්ගේ මංගල උත්සවය සඳහා.",
  },

  ceremony: {
    title: { en: "The Poruwa Ceremony", si: "පෝරුව මංගල්‍යය" },
    time: "10:48 AM",
    timeSi: "පෙ.ව. 10.48",
    date: "Thursday, March 04, 2027",
    dateSi: "2027 මාර්තු මස 04 වන බ්‍රහස්පතින්දා",
    venue: "Hemali Reception Hall",
    venueSi: "හේමාලි උත්සව ශාලාව",
    address: "Walgama, Matara",
    addressSi: "වල්ගම, මාතර",
    mapsQuery: "Hemali+Reception+Hall+Walgama+Matara",
    mapsUrl: "https://maps.app.goo.gl/kL76q3UgM2ZLp8mD9?g_st=ic",
  },
  reception: {
    title: { en: "Wedding Ceremony", si: "මංගල උත්සවය" },
    time: "09:30 AM to 04:30 PM",
    timeSi: "පෙ.ව. 09.30 සිට ප.ව. 04.30 දක්වා",
    date: "Thursday, March 04, 2027",
    dateSi: "2027 මාර්තු මස 04 වන බ්‍රහස්පතින්දා",
    venue: "Hemali Reception Hall",
    venueSi: "හේමාලි උත්සව ශාලාව",
    address: "Walgama, Matara",
    addressSi: "වල්ගම, මාතර",
    mapsQuery: "Hemali+Reception+Hall+Walgama+Matara",
    mapsUrl: "https://maps.app.goo.gl/kL76q3UgM2ZLp8mD9?g_st=ic",
  },
  dressCode: {
    en: "Traditional",
    si: "සාම්ප්‍රදායික ඇඳුම්",
  },
  contact: { name: "Pubudu & Hinushi", phone: "+94 717490817" }, // අවශ්‍ය නම් දුරකථන අංකය වෙනස් කරගන්න
} as const;

export type Lang = "en" | "si";