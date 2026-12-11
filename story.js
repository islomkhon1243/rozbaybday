const opening = document.querySelector('#opening');
const sound = document.querySelector('#sound');
const soundLabel = sound.querySelector('.sound-label');
const songPlay = document.querySelector('#song-play');
const songPosition = document.querySelector('#song-position');
const songCurrent = document.querySelector('#song-current');
const songLength = document.querySelector('#song-length');
const lyrics = document.querySelector('#lyrics');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const lyricCues = [...lyrics.querySelectorAll('[data-start]')].map(element => ({
  element, start: Number(element.dataset.start), end: Number(element.dataset.end)
}));
let activeCue;

function formatTime(seconds) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
}

function updateSongPosition() {
  const time = opening.currentTime;
  songCurrent.textContent = formatTime(time);
  songPosition.value = time;
  songPosition.setAttribute('aria-valuetext', formatTime(time));
  const cue = lyricCues.find(line => time >= line.start && time < line.end);
  if (cue === activeCue) return;
  activeCue?.element.removeAttribute('aria-current');
  activeCue = cue;
  if (!cue) return;
  cue.element.setAttribute('aria-current', 'true');
  // Scroll the lyrics pane without moving the main page.
  lyrics.scrollTo({
    top: lyrics.scrollTop + cue.element.getBoundingClientRect().top -
      lyrics.getBoundingClientRect().top - (lyrics.clientHeight - cue.element.offsetHeight) / 2,
    behavior: motion.matches || opening.seeking ? 'auto' : 'smooth'
  });
}

function updateSongDuration() {
  const ready = Number.isFinite(opening.duration) && opening.duration > 0;
  songPosition.disabled = !ready;
  songPosition.max = ready ? opening.duration : 1;
  songLength.textContent = ready ? formatTime(opening.duration) : '0:00';
  updateSongPosition();
}

function updatePlaybackState() {
  const playing = !opening.paused && !opening.error;
  sound.setAttribute('aria-pressed', String(playing));
  sound.setAttribute('aria-label', playing ? 'Выключить музыку' : 'Включить музыку');
  soundLabel.textContent = playing ? 'Звук вкл.' : 'Звук выкл.';
  songPlay.textContent = playing ? '❚❚' : '▶';
  songPlay.setAttribute('aria-label', playing ? 'Приостановить песню' : 'Воспроизвести песню');
}

function startOpening() {
  opening.play().catch(updatePlaybackState);
}

function toggleOpening() {
  if (opening.paused) startOpening();
  else opening.pause();
}

opening.volume = .72;
opening.addEventListener('play', updatePlaybackState);
opening.addEventListener('pause', updatePlaybackState);
opening.addEventListener('ended', updatePlaybackState);
opening.addEventListener('loadedmetadata', updateSongDuration);
opening.addEventListener('durationchange', updateSongDuration);
opening.addEventListener('timeupdate', updateSongPosition);
opening.addEventListener('seeked', updateSongPosition);
opening.addEventListener('error', () => {
  updatePlaybackState();
  soundLabel.textContent = 'Трек недоступен';
  sound.disabled = true;
  songPlay.disabled = true;
  songPosition.disabled = true;
});
sound.addEventListener('click', toggleOpening);
songPlay.addEventListener('click', toggleOpening);
songPosition.addEventListener('input', () => {
  opening.currentTime = Number(songPosition.value);
  updateSongPosition();
});
lyricCues.forEach(({element, start}) => {
  element.addEventListener('click', () => {
    if (!Number.isFinite(opening.duration)) return;
    opening.currentTime = start;
    updateSongPosition();
    if (opening.paused) startOpening();
  });
});
updateSongDuration();

const gate = document.querySelector('#birthday-gate');
const blowCandles = document.querySelector('#blow-candles');

function openChapter() {
  gate.close();
  const linkedSection = document.getElementById(location.hash.slice(1));
  const heading = linkedSection?.querySelector('h1, h2') ?? document.querySelector('#title');
  heading.setAttribute('tabindex', '-1');
  heading.focus({preventScroll: true});
  if (linkedSection) linkedSection.scrollIntoView({behavior: 'instant'});
  else window.scrollTo({top: 0, behavior: 'instant'});
}

blowCandles.addEventListener('click', () => {
  // Start sound inside the button gesture, before the transition.
  startOpening();
  blowCandles.disabled = true;
  gate.classList.add('is-leaving');
  if (motion.matches) openChapter();
  else window.setTimeout(openChapter, 890);
});
gate.addEventListener('cancel', event => event.preventDefault());
gate.showModal();

const scenes = [
  {
    title: 'Ночная смена',
    image: 'night',
    alt: 'Розбай в гарнитуре за домашним компьютером ночью',
    lines: [
      'За окном спит Кентау. Дома светится экран, на столе лежит гарнитура. У Розбая начинается ночная смена оператора.',
      'Когда на линии кто-то нервничает, он выслушивает и спокойно разбирается с вопросом. А под утро, когда смена заканчивается, уже светлеет.'
    ]
  },
  {
    title: 'Рукопись',
    image: 'author',
    alt: 'Розбай пишет рукопись при свете настольной лампы',
    lines: [
      'Где-то между армейскими буднями на бумаге рождались персонажи, диалоги и целый мир. Страница за страницей их набралось сто пятьдесят.',
      'У этой главы есть особенность. Только её автор решает, куда идти героям дальше.'
    ]
  },
  {
    title: 'Свой человек',
    image: 'friend',
    alt: 'Улыбающийся Розбай на крыше на фоне вечернего неба',
    lines: [
      'Двое ближе познакомились в сентябре. Через несколько месяцев один из них уже делал другому целый сайт ко дню рождения.',
      'И если бы эту историю рисовали в манге, я бы точно оставил этот кадр. Просто чтобы сказать тебе спасибо за то, что ты рядом.'
    ]
  }
];

const dialog = document.querySelector('#scene');
const sceneImage = document.querySelector('#scene-image');
const sceneLabel = document.querySelector('#scene-label');
const sceneTitle = document.querySelector('#scene-title');
const sceneLines = document.querySelector('#scene-lines');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const close = document.querySelector('#close-scene');
let current = 0;

function renderScene() {
  const item = scenes[current];
  sceneImage.src = 'assets/' + item.image + '.webp';
  sceneImage.alt = item.alt;
  sceneLabel.textContent = 'Образы / 0' + (current + 1);
  sceneTitle.textContent = item.title;
  sceneLines.replaceChildren();
  for (const line of item.lines) {
    const paragraph = document.createElement('p');
    paragraph.textContent = line;
    sceneLines.append(paragraph);
  }
  previous.disabled = current === 0;
  const last = current === 2;
  next.textContent = last ? 'Закрыть ×' : 'Дальше →';
  dialog.scrollTop = 0;
}

function openScene(index) {
  current = index;
  renderScene();
  dialog.showModal();
}

document.querySelectorAll('[data-scene]').forEach(card => {
  card.addEventListener('click', () => openScene(Number(card.dataset.scene)));
});
close.addEventListener('click', () => dialog.close());
let backdropPressed = false;
dialog.addEventListener('pointerdown', event => { backdropPressed = event.target === dialog; });
dialog.addEventListener('click', event => {
  if (backdropPressed && event.target === dialog) dialog.close();
});
previous.addEventListener('click', () => {
  current--;
  renderScene();
  if (previous.disabled) next.focus({preventScroll: true});
});
next.addEventListener('click', () => {
  if (current < 2) {
    current++;
    renderScene();
  } else {
    dialog.close();
  }
});
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' && !previous.disabled) {
    event.preventDefault();
    previous.click();
  }
  if (event.key === 'ArrowRight' && current < 2) {
    event.preventDefault();
    next.click();
  }
});

function shower(shell) {
  if (motion.matches || !Element.prototype.animate) return;
  const bounds = shell.getBoundingClientRect();
  for (let i = 0; i < 36; i++) {
    const spark = document.createElement('span');
    spark.setAttribute('aria-hidden', 'true');
    spark.textContent = i % 3 === 0 ? '✦' : '·';
    const left = 22 + Math.random() * 56;
    const color = ['#ff7768', '#ffe2a6', '#f8b3d6'][i % 3];
    Object.assign(spark.style, {
      position: 'absolute', top: '36%', left: left + '%', color,
      zIndex: '3', pointerEvents: 'none', fontSize: (11 + Math.random() * 15) + 'px'
    });
    shell.append(spark);
    const horizontal = (Math.random() - .5) * bounds.width * .6;
    const animation = spark.animate([
      {opacity: 0, transform: 'translate(0,0) scale(.7)'},
      {opacity: 1, transform: 'translate(' + horizontal * .35 + 'px,-100px)', offset: .28},
      {opacity: 0, transform: 'translate(' + horizontal + 'px,170px) rotate(150deg)'}
    ], {duration: 850 + Math.random() * 750, delay: Math.random() * 180});
    animation.onfinish = () => spark.remove();
  }
}

const routes = {
  mika: {
    name: 'Мика',
    pages: [
      {
        title: 'Последний танец',
        text: [
          'Розик только закончил ночную смену, когда Мика прислала адрес и одно сообщение: «Надень тот пиджак, который тебе так идёт».',
          'В золотом зале уже никого. В зеркалах дрожит свет свечей. Мика в чёрном платье протягивает ему руку. «С днём рождения, Розик. Я оставила нам последнюю песню».'
        ]
      },
      {
        title: 'После музыки',
        text: [
          'На последнем аккорде Мика придерживает его за лацкан. Розик чувствует её дыхание у щеки. «Я обещала себе, что сегодня скажу тебе, как ты мне нравишься».',
          'Она проводит пальцем по краю его воротника. «Ну вот. Сказала. Теперь твоя очередь».'
        ]
      }
    ],
    choices: [
      {
        label: '«Ты мне тоже. Можно тебя поцеловать?»',
        title: 'В отражении',
        text: [
          '«Можно», — отвечает Мика и чуть привстаёт на носки. В зеркале Розик успевает заметить, как у неё дрожит улыбка. Потом целует её, и отражение перестаёт его интересовать.',
          'Мика первой отстраняется и шепчет: «Только не вздумай вырезать эту сцену из своей манги».'
        ]
      },
      {
        label: '«Поставь ещё одну песню. Я хочу побыть с тобой».',
        title: 'На бис',
        text: [
          'Мика тянется к телефону, но Розик берёт её ладонь и кладёт себе на плечо. «Хотя, знаешь, можно и без музыки».',
          'Они снова танцуют. На этот раз он ведёт. Когда Розик притягивает её ближе, Мика тихо смеётся ему в шею. «Так вот какой ты, когда сам выбираешь темп».'
        ]
      }
    ]
  },
  rei: {
    name: 'Рэй',
    pages: [
      {
        title: 'Дуэль под полумесяцем',
        text: [
          'Под утро Розик открывает свою рукопись и видит новую строчку: «Я жду тебя на балконе». Он касается чернил. В комнате пахнет воском и холодным камнем.',
          'Под полумесяцем его встречает Рэй в бордовом платье. Она возвращает ему меч, который он когда-то нарисовал на полях. «Думала вызвать тебя на дуэль. Но увидела тебя в этом плаще и передумала».'
        ]
      },
      {
        title: 'На расстоянии шёпота',
        text: [
          'Рэй прислоняет меч к каменной ограде и подходит так близко, что кружево её рукава касается запястья Розика.',
          '«Обычно здесь я говорю: “Назови своё желание”». Она улыбается, не отводя взгляда. «Но сегодня твой день рождения. Хочешь, я первой назову своё?»'
        ]
      }
    ],
    choices: [
      {
        label: '«Назови. Я слушаю».',
        title: 'Желание Рэй',
        text: [
          '«Чтобы ты меня поцеловал. Если сам хочешь». Розик отвечает «хочу» и наклоняется к ней. Между башнями бьёт полночь. На этот раз они оба сбиваются со счёта.',
          'Когда Рэй отпускает его руку, у него на ладони остаётся серебряный ключ. «Приходи завтра. Можешь прямо через дверь».'
        ]
      },
      {
        label: '«Побудь со мной до рассвета».',
        title: 'До первого света',
        text: [
          'Рэй на мгновение теряет свою уверенную улыбку. Потом кладёт его руку себе на талию. «Вот теперь я понимаю, почему в твоих историях никто не хочет уходить вовремя».',
          'Они остаются на балконе. На рассвете Розик спрашивает, увидятся ли они снова. Рэй вкладывает в его ладонь серебряный ключ. «Проверь завтра».'
        ]
      }
    ]
  },
  hutao: {
    name: 'Ху Тао',
    pages: [
      {
        title: 'Фонарь без адреса',
        text: [
          'Ху Тао перехватывает Розбая на крыше в Ли Юэ и вручает ему бумажный фонарь. «Доставка желаний. Если он вернётся, значит, адресат был где-то рядом».',
          'На бумаге уже выведено: «Автору ста пятидесяти страниц. Открыть в день рождения». Розбай спрашивает, откуда она знает про страницы. Ху Тао только улыбается.'
        ]
      },
      {
        title: 'Непрошеный почтальон',
        text: [
          'Маленький призрачный огонёк выхватывает фонарь и замирает над карнизом. Ху Тао складывает ладони рупором. «Эй! Если читаешь чужую почту, хотя бы читай вслух!».',
          'Огонёк качается. Под фонарём повисает чистая карточка. Похоже, он ждёт ответа.'
        ]
      }
    ],
    choices: [
      {
        label: 'Ответить двумя строчками',
        title: 'Стихи на крыше',
        text: [
          'Розбай пишет: «Пусть завтра у героев будет путь. А мне сегодня дай чуть-чуть уснуть». Ху Тао читает и торжественно объявляет его первым автором, который заказал у призрака выходной.',
          'Огонёк возвращает фонарь прямо ей в руки. Внутри лежит записка: «С днём рождения. Высыпайся. Это приказ почты».'
        ]
      },
      {
        label: 'Отправить фонарь дальше',
        title: 'Письмо самому себе',
        text: [
          'Розбай дописывает на карточке: «Мне через год». Они с Ху Тао смотрят, как фонарь поднимается над крышами, пока не становится неотличим от звезды.',
          '«Хороший адрес», — говорит Ху Тао. «Если перехватишь письмо раньше срока, делись тортом».'
        ]
      }
    ]
  },
  furina: {
    name: 'Фурина',
    pages: [
      {
        title: 'Премьера для одного',
        text: [
          'В опере Фонтейна гаснет свет. Розбай сидит один в зрительном зале. Занавес приоткрывается, и Фурина подзывает его на сцену. «Где автор? У меня в пьесе пропала последняя страница».',
          'Он узнаёт в сценарии одну из сцен, которые писал в армии. Только место финала оставлено пустым.'
        ]
      },
      {
        title: 'Тишина перед репликой',
        text: [
          'Фурина включает один прожектор и вручает Розбаю карандаш. «До поклона десять секунд. Можно импровизировать. Только не пиши “все проснулись, и это был сон”».',
          'Она сама с трудом сдерживает смех. На заднике вместо декораций медленно проступают ночные огни Кентау.'
        ]
      }
    ],
    choices: [
      {
        label: 'Сыграть финал вместе',
        title: 'На бис вдвоём',
        text: [
          'Розбай откладывает карандаш. Фурина подхватывает его первую реплику так ловко, будто они репетировали неделю. Договорившись о финале прямо на сцене, они кланяются пустому залу.',
          'Из-за кулис выкатывается торт. «С днём рождения», — говорит Фурина. «За такую импровизацию даже второй кусок разрешаю».'
        ]
      },
      {
        label: 'Оставить финал открытым',
        title: 'Пустая строка',
        text: [
          'Розбай ставит на последней странице многоточие. Фурина изучает правку и возвращает ему сценарий. «Прекрасно. Значит, у меня есть законный повод вызвать тебя на следующую репетицию».',
          'В графе «премьера» она ставит дату 12.12, а напротив слова «автор» аккуратно пишет его имя.'
        ]
      }
    ]
  },
  anastasia: {
    name: 'Анастасия',
    pages: [
      {
        title: 'Страница среди льда',
        text: [
          'В ледяном дворце Анастасия встречает Розбая у окна. За стеклом идёт снег, на подоконнике лежит рукопись, скованная инеем. «Нашла её в библиотеке. Открывается только в твой день рождения».',
          'Розбай узнаёт свой почерк. На первой странице стоит 12.12, хотя он никогда не ставил дату на этом черновике.'
        ]
      },
      {
        title: 'Чернила оттаивают',
        text: [
          'Анастасия ставит рядом две чашки чая. От тепла на бумаге проявляются строки, которые Розбай когда-то зачеркнул. Они успевают прочитать одну: «Мне хотелось бы знать, чем всё кончится».',
          'Царица переворачивает страницу. «Хочешь вернуть старый финал или узнаем, что сочинишь сейчас?»'
        ]
      }
    ],
    choices: [
      {
        label: 'Прочитать старый финал',
        title: 'То, что осталось',
        text: [
          'Розбай читает вслух. Анастасия молча слушает и только в конце подвигает к нему чашку. «Тот, кто это писал, очень хотел, чтобы у его героя всё получилось».',
          'На форзаце она оставляет тёплую на ощупь закладку и пожелание: «С днём рождения. Пусть в этом году получится и у автора».'
        ]
      },
      {
        label: 'Написать новую строку',
        title: 'После снегопада',
        text: [
          'Розбай пишет: «Он отложил перо. Впервые за долгое время ему было куда вернуться утром». Иней тает, и Анастасия открывает окно. За ним виден первый свет.',
          '«Я бы прочитала следующую главу», — говорит она. «Но сначала допей чай. У тебя сегодня выходной хотя бы в этой истории».'
        ]
      }
    ]
  }
};

const storyDialog = document.querySelector('#bonus-story');
const storyShell = document.querySelector('#story-shell');
const storyArt = document.querySelector('#story-art');
const storyImage = document.querySelector('#story-image');
const storyTitle = document.querySelector('#bonus-story-title');
const storyCaption = document.querySelector('#story-caption');
const storyPage = document.querySelector('#story-page');
const storyOptions = document.querySelector('#story-options');
const bonusStatus = document.querySelector('#bonus-status');
const secretPage = document.querySelector('#secret-page');
const completedRoutes = new Set();

function storyOption(label, action, primary = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = primary ? 'button primary' : 'button outline';
  button.textContent = label;
  button.addEventListener('click', action);
  return button;
}

function showStoryPage(title, caption, paragraphs, options) {
  storyTitle.textContent = title;
  storyCaption.textContent = caption;
  storyPage.replaceChildren(...paragraphs.map(text => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    return paragraph;
  }));
  storyOptions.replaceChildren(...options);
  if (!storyDialog.open) storyDialog.showModal();
  storyDialog.scrollTop = 0;
  storyTitle.focus({preventScroll: true});
}

function openRoute(card, pageIndex = 0) {
  const key = card.dataset.route;
  const route = routes[key];
  const page = route.pages[pageIndex];
  const image = card.querySelector('img');
  storyShell.dataset.route = key;
  storyArt.hidden = false;
  storyImage.src = image.currentSrc || image.src;
  storyImage.alt = image.alt;
  const last = pageIndex === route.pages.length - 1;
  const options = last
    ? route.choices.map(choice => storyOption(choice.label, () => finishRoute(card, route, choice)))
    : [storyOption('Продолжить →', () => openRoute(card, pageIndex + 1), true)];
  showStoryPage(page.title, route.name, page.text, options);
}

function finishRoute(card, route, choice) {
  completedRoutes.add(card.dataset.route);
  card.querySelector('.route-action').textContent = 'Перечитать ↗';
  if (completedRoutes.size === Object.keys(routes).length && secretPage.hidden) {
    secretPage.hidden = false;
    bonusStatus.textContent = 'Открылась страница 151.';
  }
  showStoryPage(choice.title, route.name + ' / Финал', choice.text, [
    storyOption('К историям ↩', () => storyDialog.close(), true)
  ]);
}

document.querySelectorAll('[data-route].route-card').forEach(card => {
  card.addEventListener('click', () => openRoute(card));
});
document.querySelector('#close-bonus-story').addEventListener('click', () => storyDialog.close());
document.querySelector('#open-epilogue').addEventListener('click', () => {
  storyShell.dataset.route = 'epilogue';
  storyArt.hidden = true;
  showStoryPage('Страница 151', 'После пяти историй', [
    'Розик открывает тетрадь на чистой странице. На полях он рисует серебряный ключ, золотое зеркало, бумажный фонарь, театральный занавес и снежинку.',
    'Он улыбается и в самом верху пишет: «Глава двадцать пятая. Продолжение следует».',
    'С днём рождения, Розик. С нетерпением жду твоих настоящих 151-й, 152-й и всех следующих страниц. — Сайхон'
  ], [storyOption('К историям ↩', () => storyDialog.close(), true)]);
  shower(storyShell);
});

const progress = document.querySelector('.progress');
const navigation = [...document.querySelectorAll('nav a')];
const sections = navigation.map(link => document.querySelector(link.hash));

function updateReadingPosition() {
  const pageHeight = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = 'scaleX(' + (pageHeight > 0 ? Math.min(1, Math.max(0, scrollY / pageHeight)) : 0) + ')';
  let active = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= innerHeight * .44) active = index;
  });
  navigation.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateReadingPosition, {passive: true});
window.addEventListener('resize', updateReadingPosition);
updateReadingPosition();

const canvas = document.querySelector('#embers');
const context = canvas.getContext('2d');
if (context) {
  let width = 0;
  let height = 0;
  let frame = 0;
  let visible = false;
  let lastTime = 0;
  const particles = Array.from({length: 37}, () => ({
    x: Math.random(), y: Math.random(), speed: .009 + Math.random() * .035,
    size: .6 + Math.random() * 1.8, phase: Math.random() * 6.28
  }));

  function resizeCanvas() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const density = Math.min(devicePixelRatio || 1, 2);
    canvas.width = width * density;
    canvas.height = height * density;
    context.setTransform(density, 0, 0, density, 0, 0);
  }

  function draw(time) {
    const seconds = Math.min((time - (lastTime || time)) / 1000, .05);
    lastTime = time;
    context.clearRect(0, 0, width, height);
    for (const particle of particles) {
      particle.y -= particle.speed * seconds;
      if (particle.y < -.04) particle.y = 1.04;
      const flicker = Math.sin(time * .0015 + particle.phase);
      const x = particle.x * width + flicker * 23;
      context.fillStyle = 'rgba(255,129,95,' + (.25 + .22 * flicker) + ')';
      context.beginPath();
      context.arc(x, particle.y * height, particle.size, 0, Math.PI * 2);
      context.fill();
    }
    frame = requestAnimationFrame(draw);
  }

  function updateEmbers() {
    cancelAnimationFrame(frame);
    lastTime = 0;
    if (visible && !motion.matches) frame = requestAnimationFrame(draw);
    else context.clearRect(0, 0, width, height);
  }

  new ResizeObserver(resizeCanvas).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateEmbers();
  }).observe(canvas);
  motion.addEventListener('change', updateEmbers);
}

const dateDisplay = document.querySelector('#date-display');
const dateButton = document.querySelector('#date-button');
const dateStatus = document.querySelector('#date-status');

dateButton.addEventListener('click', () => {
  const showYear = dateButton.dataset.side !== 'back';
  dateButton.dataset.side = showYear ? 'back' : 'front';
  dateButton.setAttribute('aria-label', showYear
    ? 'Повернуть медальон и показать дату'
    : 'Повернуть медальон и узнать год рождения');
  dateStatus.textContent = showYear ? 'Розбай родился 12 декабря 2001 года.' : 'Дата рождения — 12.12.';
});
dateDisplay.addEventListener('pointermove', event => {
  if (motion.matches || event.pointerType !== 'mouse') return;
  const bounds = dateDisplay.getBoundingClientRect();
  const horizontal = (event.clientX - bounds.left) / bounds.width - .5;
  const vertical = (event.clientY - bounds.top) / bounds.height - .5;
  dateDisplay.style.setProperty('--coin-x', (8 - vertical * 26) + 'deg');
  dateDisplay.style.setProperty('--coin-y', (-7 + horizontal * 36) + 'deg');
}, {passive: true});
dateDisplay.addEventListener('pointerleave', () => {
  dateDisplay.style.removeProperty('--coin-x');
  dateDisplay.style.removeProperty('--coin-y');
});

const quest = document.querySelector('#quest-shell');
const questTitle = document.querySelector('#quest-title');
const questInstructions = document.querySelector('#quest-instructions');
const flyingKey = document.querySelector('#flying-key');
const questDoor = document.querySelector('#quest-door');
const codeForm = document.querySelector('#vault-code');
const codeNumber = document.querySelector('#vault-number');
const codeFeedback = document.querySelector('#code-feedback');
const reopenVault = document.querySelector('#reopen-vault');
const vaultPage = document.querySelector('#vault-page');
const vaultTitle = document.querySelector('#vault-page-title');
const gallery = document.querySelector('#vault-gallery');
const particles = document.querySelector('#vault-particles');
const folder = document.querySelector('#vault-folder-input');
const galleryStatus = document.querySelector('#vault-gallery-status');
const photo = document.querySelector('#vault-photo');
const photoImage = document.querySelector('#vault-photo-image');
const photoTitle = document.querySelector('#vault-photo-title');
const previousPhoto = document.querySelector('#previous-vault-photo');
const nextPhoto = document.querySelector('#next-vault-photo');
const gallerySize = 25;
let tiles = [];
let folderUrls = [];
let photoIndex = 0;
let layoutFrame;
let particleFolderUrl;
const placeholderRatios = [1.6, .78, 1, .71, 1.18, .84];

function layoutGallery() {
  layoutFrame = undefined;
  const width = gallery.clientWidth;
  if (!width) return;
  const style = getComputedStyle(gallery);
  const columns = Number(style.getPropertyValue('--vault-columns'));
  const gap = Number(style.getPropertyValue('--vault-gap'));
  const rowHeight = Number(style.getPropertyValue('--vault-row'));
  const columnWidth = (width - (columns - 1) * gap) / columns;

  tiles.forEach((tile, index) => {
    const ratio = Number(tile.dataset.ratio) || placeholderRatios[index % placeholderRatios.length];
    const span = ratio >= 1.36 ? 2 : 1;
    const tileWidth = columnWidth * span + gap * (span - 1);
    const height = Math.max(42, tileWidth / ratio);
    tile.style.setProperty('--vault-span', span);
    tile.style.setProperty('--vault-rows', Math.ceil((height + gap) / rowHeight));
  });
}

function scheduleGalleryLayout() {
  if (layoutFrame === undefined) layoutFrame = requestAnimationFrame(layoutGallery);
}

let lastGalleryWidth;
new ResizeObserver(([entry]) => {
  if (lastGalleryWidth === entry.contentRect.width) return;
  lastGalleryWidth = entry.contentRect.width;
  scheduleGalleryLayout();
}).observe(gallery);

function setVaultParticles(src) {
  particles.hidden = true;
  particles.src = src;
}

particles.addEventListener('load', () => { particles.hidden = false; });
particles.addEventListener('error', () => { particles.hidden = true; });

function createGallery(sources) {
  tiles = Array.from({length: gallerySize}, (_, index) => {
    const number = String(index + 1).padStart(2, '0');
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'vault-tile';
    tile.disabled = true;
    tile.textContent = number;
    tile.setAttribute('aria-label', 'Место для фото ' + number);
    if (!sources[index]) return tile;
    const image = document.createElement('img');
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.addEventListener('load', () => {
      tile.dataset.ratio = image.naturalWidth / image.naturalHeight;
      scheduleGalleryLayout();
      tile.disabled = false;
      tile.setAttribute('aria-label', 'Открыть фото ' + number);
    }, {once: true});
    image.addEventListener('error', () => image.remove(), {once: true});
    tile.addEventListener('click', () => showVaultPhoto(index));
    tile.append(image);
    image.src = sources[index];
    return tile;
  });
  gallery.replaceChildren(...tiles);
  scheduleGalleryLayout();
}

function nextPhotoIndex(direction) {
  for (let index = photoIndex + direction; index >= 0 && index < tiles.length; index += direction) {
    if (!tiles[index].disabled) return index;
  }
  return -1;
}

function showVaultPhoto(index) {
  if (index < 0) return;
  photoIndex = index;
  const image = tiles[index].querySelector('img');
  photoTitle.textContent = 'Фото ' + (index + 1) + ' / ' + gallerySize;
  photoImage.alt = 'Фото ' + (index + 1) + ' из шедеврогалереи';
  photoImage.src = image.currentSrc || image.src;
  previousPhoto.disabled = nextPhotoIndex(-1) < 0;
  nextPhoto.disabled = nextPhotoIndex(1) < 0;
  if (!photo.open) photo.showModal();
}

function openVaultPage() {
  if (quest.dataset.step !== 'unlocked') return;
  if (tiles.length === 0) {
    const galleryPath = gallery.dataset.galleryFolder;
    const extension = gallery.dataset.galleryExtension;
    const sources = Array.from({length: gallerySize}, (_, index) => {
      return galleryPath + String(index + 1).padStart(2, '0') + '.' + extension;
    });
    createGallery(sources);
    setVaultParticles(galleryPath + particles.dataset.filename);
  }
  vaultPage.showModal();
  scheduleGalleryLayout();
  vaultPage.scrollTop = 0;
  vaultTitle.focus({preventScroll: true});
}

flyingKey.addEventListener('click', () => {
  if (quest.dataset.step !== 'catch') return;
  quest.dataset.step = 'key';
  questTitle.textContent = 'Ключ пойман.';
  questInstructions.textContent = 'Теперь нажми на дверь.';
  questDoor.disabled = false;
  flyingKey.hidden = true;
  questDoor.focus({preventScroll: true});
});
questDoor.addEventListener('click', () => {
  if (quest.dataset.step !== 'key') return;
  quest.dataset.step = 'code';
  questTitle.textContent = 'Остался код.';
  questInstructions.textContent = 'Введи число. Я подскажу, горячо или холодно.';
  questDoor.disabled = true;
  codeForm.hidden = false;
  codeNumber.focus({preventScroll: true});
});
codeForm.addEventListener('submit', event => {
  event.preventDefault();
  if (quest.dataset.step !== 'code') return;
  if (!/^\d{2}$/.test(codeNumber.value.trim())) {
    codeFeedback.textContent = 'Введи ровно две цифры.';
    delete codeFeedback.dataset.heat;
    codeNumber.focus();
    return;
  }
  const answer = 69;
  const guess = Number(codeNumber.value);
  if (guess === answer) {
    quest.dataset.step = 'unlocked';
    questTitle.textContent = 'Тайник открыт.';
    questInstructions.textContent = 'Дверь для тебя открыта.';
    codeForm.hidden = true;
    reopenVault.hidden = false;
    openVaultPage();
    return;
  }
  const distance = Math.abs(guess - answer);
  const [heat, label] = distance <= 2 ? ['hot', 'Обжигает!'] :
    distance <= 7 ? ['hot', 'Горячо.'] :
    distance <= 17 ? ['warm', 'Тепло.'] : ['cold', 'Холодно.'];
  codeFeedback.dataset.heat = heat;
  codeFeedback.textContent = label + (guess < answer ? ' Попробуй большее число.' : ' Попробуй меньшее число.');
  codeNumber.focus({preventScroll: true});
  codeNumber.select();
});
reopenVault.addEventListener('click', openVaultPage);
document.querySelector('#vault-back').addEventListener('click', () => vaultPage.close());
vaultPage.addEventListener('close', () => reopenVault.focus({preventScroll: true}));
document.querySelector('#close-vault-photo').addEventListener('click', () => photo.close());
previousPhoto.addEventListener('click', () => showVaultPhoto(nextPhotoIndex(-1)));
nextPhoto.addEventListener('click', () => showVaultPhoto(nextPhotoIndex(1)));
photo.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showVaultPhoto(nextPhotoIndex(event.key === 'ArrowLeft' ? -1 : 1));
  }
});
if (folder && location.protocol === 'file:' && 'webkitdirectory' in folder) {
  document.querySelector('#vault-folder').hidden = false;
}
folder?.addEventListener('change', () => {
  const selected = [...folder.files];
  const animation = selected.find(file => file.name.toLowerCase() === particles.dataset.filename);
  if (animation) {
    if (particleFolderUrl) URL.revokeObjectURL(particleFolderUrl);
    particleFolderUrl = URL.createObjectURL(animation);
    setVaultParticles(particleFolderUrl);
  }
  const files = selected.filter(file => /\.(jpe?g|png|webp)$/i.test(file.name));
  if (files.length > 0) {
    files.sort((a, b) => a.name.localeCompare(b.name, 'ru', {numeric: true}));
    folderUrls.forEach(url => URL.revokeObjectURL(url));
    folderUrls = files.slice(0, gallerySize).map(file => URL.createObjectURL(file));
    createGallery(folderUrls);
    galleryStatus.textContent = folderUrls.length + ' из ' + gallerySize + ' мест заполнено.';
  } else {
    galleryStatus.textContent = animation ? 'Фон выбран.' : 'В папке нет фото JPG, PNG или WebP и файла particles.gif.';
  }
  folder.value = '';
});

const coverMotion = document.querySelector('#cover-motion');
const coverVideo = document.querySelector('#cover-video');
const coverVideoToggle = document.querySelector('#cover-video-toggle');
let coverVisible = false;
let videoChoice;

function updateCoverVideo() {
  if (coverVisible && (videoChoice ?? !motion.matches)) {
    coverVideo.play().catch(() => {});
  } else {
    coverVideo.pause();
  }
}

coverVideo.addEventListener('playing', () => {
  coverMotion.classList.add('has-video');
  coverVideoToggle.textContent = 'Пауза видео';
});
coverVideo.addEventListener('pause', () => {
  coverVideoToggle.textContent = 'Включить видео';
});
coverVideo.addEventListener('error', () => {
  coverMotion.classList.remove('has-video');
  coverVideoToggle.hidden = true;
});
coverVideoToggle.addEventListener('click', () => {
  videoChoice = coverVideo.paused;
  updateCoverVideo();
});
new IntersectionObserver(([entry]) => {
  coverVisible = entry.isIntersecting;
  updateCoverVideo();
}).observe(coverMotion);
motion.addEventListener('change', updateCoverVideo);

