import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { sortCardsDescending, type Card } from './cards';

const CARD_WIDTH = 120;
const CARD_HEIGHT = Math.round((1044 / 750) * CARD_WIDTH);
const CARD_OVERLAP = 50;
const CARD_DEFAULT_PADDING = 8;

export interface CardImageLayout {
  readonly gap?: number;
  readonly padding?: number;
}

export interface CardImageOptions {
  readonly imageDirectory?: string;
}

export class CardImageRenderer {
  private readonly cache = new Map<string, string>();
  private readonly imageDirectory: string;

  constructor(options: CardImageOptions = {}) {
    this.imageDirectory = path.resolve(
      options.imageDirectory ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../image'),
    );
  }

  async render(cards: readonly Card[], layout: CardImageLayout = {}): Promise<string> {
    if (cards.length === 0) {
      throw new Error('不能拼接空牌面。');
    }
    const orderedCards = sortCardsDescending(cards);
    const gap = layout.gap ?? CARD_OVERLAP - CARD_WIDTH;
    const padding = layout.padding ?? CARD_DEFAULT_PADDING;
    const key = `${padding}:${gap}:${orderedCards.map((card) => card.id).join('|')}`;
    const cached = this.cache.get(key);
    if (cached) return cached;

    const width = orderedCards.length * CARD_WIDTH + (orderedCards.length - 1) * gap + padding * 2;
    const height = CARD_HEIGHT + padding * 2;
    const composites = await Promise.all(
      orderedCards.map(async (card, index) => ({
        input: await sharp(path.join(this.imageDirectory, card.imageName))
          .resize(CARD_WIDTH, CARD_HEIGHT, { fit: 'fill' })
          .png()
          .toBuffer(),
        left: padding + index * (CARD_WIDTH + gap),
        top: padding,
      })),
    );
    const buffer = await sharp({
      create: {
        width,
        height,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite(composites)
      .png()
      .toBuffer();
    const uri = `base64://${buffer.toString('base64')}`;
    this.cache.set(key, uri);
    return uri;
  }
}
