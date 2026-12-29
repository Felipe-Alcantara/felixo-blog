import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const LARGURA_MAXIMA = 1600;
const QUALIDADE_WEBP = 82;

/**
 * Salva uma imagem colada/arrastada no editor: redimensiona (nunca alarga,
 * só encolhe se passar de `LARGURA_MAXIMA`) e converte para webp — formato
 * menor que PNG/JPEG na maioria dos casos, sem perda visível no post.
 *
 * O nome é o primeiro `imagem-NN.webp` livre no rascunho e na pasta publicada:
 * o "Publicar" copia o rascunho por cima dela, então repetir um nome trocaria a
 * imagem de um post que já está no ar.
 *
 * Devolve o nome do arquivo gravado (não o caminho completo — quem chama já
 * sabe a pasta e monta o link relativo `./slug/arquivo.webp`).
 */
export async function salvarImagemOtimizada(
  bytes: Buffer,
  pastaDoRascunho: string,
  pastaPublicada: string,
): Promise<string> {
  const webp = await sharp(bytes)
    .resize({ width: LARGURA_MAXIMA, withoutEnlargement: true })
    .webp({ quality: QUALIDADE_WEBP })
    .toBuffer();
  await mkdir(pastaDoRascunho, { recursive: true });

  for (let numero = 1; ; numero += 1) {
    const nomeArquivo = `imagem-${String(numero).padStart(2, '0')}.webp`;
    if (existsSync(join(pastaPublicada, nomeArquivo))) continue;
    try {
      // `wx` falha se o arquivo existe, então duas colagens seguidas não dividem o nome.
      await writeFile(join(pastaDoRascunho, nomeArquivo), webp, { flag: 'wx' });
      return nomeArquivo;
    } catch (erro) {
      if ((erro as NodeJS.ErrnoException).code !== 'EEXIST') throw erro;
    }
  }
}
