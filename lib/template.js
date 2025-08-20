import { getNepaliDateEnglish } from './date';

export function generateDailyTemplate() {
  const date = getNepaliDateEnglish();
  return {
    date,
    sections: [
      { title: 'Scam review', content: '' },
      { title: 'frands', content: '' },
      { title: '2023-2022', content: '' },
      { title: 'Fortune gaming', content: '' },
      { title: `${date} names`, content: '' },
    ],
  };
}
