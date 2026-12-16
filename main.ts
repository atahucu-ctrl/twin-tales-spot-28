// Entrypoint rakitan dossier: salin aset game + screenshot, lalu bungkus.
// Jalan langsung pakai `node main.ts`, tanpa langkah build terpisah.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// Folder repo diambil dari lokasi file ini, bukan cwd pemanggil.
const repoRoot = dirname(fileURLToPath(import.meta.url));

// Tujuan akhir bisa dioverride lewat env, default-nya /output.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Batas ukuran yang disepakati untuk dossier spot-the-difference.
const limits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Siapkan folder keluaran dari keadaan bersih tiap kali jalan.
mkdirSync(outDir, { recursive: true });
for (const sub of ['game', 'screenshots']) {
  rmSync(join(outDir, sub), { recursive: true, force: true });
}

// Salin isi repo apa adanya supaya hasil dua kali jalan selalu sama.
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), {
  recursive: true,
});

// Builder vendor yang mengemas metadata + berkas jadi satu dossier.
const packed = buildDossier(repoRoot, limits);
writeFileSync(join(outDir, 'dossier.json'), packed);
