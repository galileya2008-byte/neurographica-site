export type UpdateCard = {
  id: string;
  category: "Подборки" | "Полезное" | "Предложения";
  title: string;
  description: string;
  image: string;
  href: string;
  date: string;
  action: string;
  note?: string;
};

// Новая карточка с более поздней датой автоматически появляется выше остальных.
export const curatedUpdates: UpdateCard[] = [
  {
    id: "winter-films-2026",
    category: "Подборки",
    title: "Кино для зимнего вечера",
    description: "Четыре истории о выборе, поддержке и переменах. С короткими вопросами, которые можно обсудить после просмотра.",
    image: "/images/covers/winter-films.webp",
    href: "/podarki/filmy-na-novyy-god/",
    date: "2026-12-04",
    action: "Открыть подборку",
    note: "Бесплатно · без регистрации",
  },
  {
    id: "advent-2026",
    category: "Предложения",
    title: "Декабрь для себя: Адвент",
    description: "Каждый день — новое окошко: практики, творческие задания и отдельные предложения на уроки.",
    image: "/images/covers/pismo-dedu-morozu.png",
    href: "https://neirogalina.ru/advent-2026",
    date: "2026-12-04",
    action: "Открыть Адвент",
    note: "Вход бесплатно · регистрация в школе",
  },
  {
    id: "hrustalny-most-recording",
    category: "Предложения",
    title: "Хрустальный мост: от осени к мечте",
    description: "Запись занятия Нейрографикой о переходе от внутреннего увядания к образу желаемого будущего.",
    image: "/images/covers/hrustalny-most.webp",
    href: "/masterclasses/hrustalny-most/",
    date: "2026-12-01",
    action: "Посмотреть занятие",
    note: "Платная запись · условия на странице занятия",
  },
];

export const winterFilms = [
  {
    title: "Отпуск по обмену", year: 2006,
    description: "Две женщины меняются домами на время рождественских каникул. Романтическая история о смене привычного окружения и готовности впустить в жизнь новое.",
    question: "Что в своём привычном сценарии я хотела бы изменить?",
    source: "https://www.kinopoisk.ru/film/104927/",
  },
  {
    title: "Клаус", year: 2019,
    description: "Анимационная история о почтальоне и нелюдимом мастере игрушек. Подойдёт для вечера, когда хочется вспомнить о доброте, сотрудничестве и силе небольших поступков.",
    question: "Какой небольшой добрый поступок мне хочется сделать без ожидания награды?",
    source: "https://www.netflix.com/title/80183187",
  },
  {
    title: "Эта замечательная жизнь", year: 1946,
    description: "Классическая рождественская история о человеке, которому трудно увидеть ценность собственной жизни. В фильме есть тяжёлые переживания и тема самоубийства — учитывайте это при выборе настроения для просмотра.",
    question: "Чью поддержку я иногда воспринимаю как само собой разумеющееся?",
    source: "https://www.ticketland.ru/journal/articles/reviews/luchshie-novogodnie-filmi-chto-posmotret-na-kanikulah/",
  },
  {
    title: "Рождественская история", year: 2009,
    description: "Анимационная экранизация повести Диккенса о Скрудже и встрече с прошлым, настоящим и возможным будущим. Некоторые эпизоды мрачные: это не безусловно лёгкий мультфильм для маленьких детей.",
    question: "Если я продолжу жить так же, что захочу сохранить, а что — пересмотреть?",
    source: "https://www.ticketland.ru/journal/articles/reviews/luchshie-novogodnie-filmi-chto-posmotret-na-kanikulah/",
  },
];
