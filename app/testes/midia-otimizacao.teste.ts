import { mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import sharp from 'sharp';
import { salvarImagemOtimizada } from '../src/principal/midia/otimizacao';

let pastaTemp: string;
let rascunho: string;
let publicada: string;

beforeEach(async () => {
  pastaTemp = await mkdtemp(join(tmpdir(), 'felixo-editor-otimizacao-'));
  rascunho = join(pastaTemp, 'rascunhos', 'meu-post');
  publicada = join(pastaTemp, 'posts', 'meu-post');
});

afterEach(async () => {
  await rm(pastaTemp, { recursive: true, force: true });
});

/** PNG sólido gerado em memória — sem depender de arquivo de fixture no repo. */
async function pngDeTeste(largura: number, altura: number): Promise<Buffer> {
  return sharp({
    create: { width: largura, height: altura, channels: 3, background: { r: 200, g: 100, b: 250 } },
  })
    .png()
    .toBuffer();
}

/**
 * Metadados do arquivo gravado, lidos a partir dos bytes. `sharp(caminho)` deixa o
 * arquivo aberto no cache do libvips, e no Windows o `rm` do `afterEach` falha com
 * EBUSY ao apagar o `.webp`.
 */
async function metadadosDoArquivo(caminho: string) {
  return sharp(await readFile(caminho)).metadata();
}

describe('salvarImagemOtimizada', () => {
  it('converte para webp e devolve o nome do arquivo gravado', async () => {
    const png = await pngDeTeste(400, 300);
    const nomeArquivo = await salvarImagemOtimizada(png, rascunho, publicada);

    expect(nomeArquivo).toBe('imagem-01.webp');
    const info = await metadadosDoArquivo(join(rascunho, nomeArquivo));
    expect(info.format).toBe('webp');
    expect(info.width).toBe(400);
    expect(info.height).toBe(300);
  });

  it('encolhe imagem maior que a largura máxima, preservando proporção', async () => {
    const png = await pngDeTeste(3200, 1600);
    const nomeArquivo = await salvarImagemOtimizada(png, rascunho, publicada);

    const info = await metadadosDoArquivo(join(rascunho, nomeArquivo));
    expect(info.width).toBe(1600);
    expect(info.height).toBe(800);
  });

  it('não alarga imagem menor que a largura máxima', async () => {
    const png = await pngDeTeste(200, 100);
    const nomeArquivo = await salvarImagemOtimizada(png, rascunho, publicada);

    const info = await metadadosDoArquivo(join(rascunho, nomeArquivo));
    expect(info.width).toBe(200);
  });

  it('cria a pasta de destino se ela ainda não existir', async () => {
    const png = await pngDeTeste(100, 100);
    const nomeArquivo = await salvarImagemOtimizada(png, rascunho, publicada);

    const info = await stat(join(rascunho, nomeArquivo));
    expect(info.isFile()).toBe(true);
  });

  it('não reaproveita o nome de uma imagem do rascunho nem de uma publicada', async () => {
    await mkdir(rascunho, { recursive: true });
    await mkdir(publicada, { recursive: true });
    await writeFile(join(publicada, 'imagem-01.webp'), 'publicada');
    await writeFile(join(rascunho, 'imagem-02.webp'), 'do rascunho');

    const png = await pngDeTeste(100, 100);
    expect(await salvarImagemOtimizada(png, rascunho, publicada)).toBe('imagem-03.webp');

    expect(await readFile(join(publicada, 'imagem-01.webp'), 'utf-8')).toBe('publicada');
    expect(await readFile(join(rascunho, 'imagem-02.webp'), 'utf-8')).toBe('do rascunho');
    expect(await readdir(publicada)).toEqual(['imagem-01.webp']);
  });

  it('duas imagens coladas ao mesmo tempo recebem nomes diferentes', async () => {
    const png = await pngDeTeste(100, 100);
    const nomes = await Promise.all([
      salvarImagemOtimizada(png, rascunho, publicada),
      salvarImagemOtimizada(png, rascunho, publicada),
    ]);

    expect(nomes.sort()).toEqual(['imagem-01.webp', 'imagem-02.webp']);
  });
});
