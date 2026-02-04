export enum DecorationType {
  Sticker = 'STICKER',
  Ribbon = 'RIBBON',
  Frame = 'FRAME',
}

export const DecorationTypeLabels = {
  [DecorationType.Sticker]: 'Стикер',
  [DecorationType.Ribbon]: 'Лента',
  [DecorationType.Frame]: 'Рамка',
}

export enum DecorationCategory {
  Vacation = 'VACATION',
  Wedding = 'WEDDING',
  Children = 'CHILDREN',
  Animals = 'ANIMALS',
  Holidays = 'HOLIDAYS',
  Universal = 'UNIVERSAL',
}

export const DecorationCategoryLabels = {
  [DecorationCategory.Vacation]: 'Отпуск',
  [DecorationCategory.Wedding]: 'Свадьба',
  [DecorationCategory.Children]: 'Дети',
  [DecorationCategory.Animals]: 'Животные',
  [DecorationCategory.Holidays]: 'Праздники',
  [DecorationCategory.Universal]: 'Универсальные',
}
