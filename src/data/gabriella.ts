// Semua data bisa diedit di sini
export const me = { name: "Gabriella Abigail Lizzy", birthday: "19 October 2007", height: "160 cm", weight: "49 kg" };
const soon = "Belum diisi";
export const sides = [["The girl behind the name", "Gabriella adalah perempuan yang kuat, Abigail adalah kebahagiaan, dan Lizzy adalah janji.", "moon"], ["Her personality", "Agak kekanak-kanakan, introvert, tapi lumayan pintar.", "butterfly"], ["Her dreams", "Menjadi independent woman.", "star"], ["Her little habits", "Kalau pagi suka makan buah, buah apa pun itu.", "flower"], ["Her favorite things", "Music, basketball player (?), and games.", "bottle"]];
export const details = [["Favorite color", "White"], ["Favorite food", "Rice bowl atau chicken salted egg"], ["Favorite place", "Belum diisi"], ["Favorite song", "Belum diisi"], ["Hobbies", "Games dan makan"], ["Random facts", "Kalau bete, bisa menghilang seharian."]];
// cover: taruh file di public/assets/albums lalu isi mis. "/assets/albums/nicole.jpg"
export const albums = [
  { artist: "The Weeknd", title: "Hurry Up Tomorrow", cover: "" },
  { artist: "NIKI", title: "Nicole", cover: "" },
  { artist: "Hindia", title: "Menari dengan Bayangan", cover: "" },
];
// Cukup simpan foto di public/assets/photos/ dengan nama face.jpg, 1.jpg ... 6.jpg
export const face = "/assets/photos/face.jpg";
export const photos = [1, 2, 5].map((n, i) => ({ src: `/assets/photos/${n}.jpg`, caption: `Memory ${i + 1}` }));
export const letter = "Dear everyone,\n\nUntuk siapa pun yang membaca ini, semoga hari-harimu selalu dipenuhi hal-hal baik.\nJangan terlalu keras pada diri sendiri. Tidak apa-apa jika perjalananmu berbeda dari orang lain. Tetaplah menjadi pribadi yang baik, berani bermimpi, dan jangan kehilangan alasan untuk tersenyum.\nSemoga kita semua menemukan kebahagiaan dengan cara masing-masing.\n\nWith love,\nGabriella Abigail Lizzy ♡";
