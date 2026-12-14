const content = {
  title: '会思考，也要看得见。',
  question: '推理和视觉定位，如何支持语言模型智能体的规划？',
  introduction: '智能体会朝着目标采取行动。要走对下一步，它既需要理解任务，也需要把语言与眼前的对象连接起来。',
  concepts: [
    {
      id: 'reasoning', name: '推理', english: 'Reasoning', verb: 'Think',
      description: '理解目标，把复杂任务拆成可以处理的小步骤。',
      example: '先想清楚：宝藏在哪里？到达它之前，要经过哪些地方？',
      takeaway: '我为什么要走这一步？'
    },
    {
      id: 'vision', name: '视觉定位', english: 'Visual grounding', verb: 'See',
      description: '把语言中的指令，与画面里的对象或界面元素对应起来。',
      example: '看清哪一座是通向宝藏的桥，就像在屏幕上找到正确的按钮。',
      takeaway: '我要找的对象在哪里？'
    },
    {
      id: 'planning', name: '规划', english: 'Planning', verb: 'Plan',
      description: '安排动作的顺序，并根据行动后的反馈调整下一步。',
      example: '选择路线，走上石桥；如果前方出现障碍，就重新安排路线。',
      takeaway: '接下来做什么，顺序是什么？'
    }
  ],
  research: {
    status: '研究计划',
    method: '定性文献分析',
    sample: '计划阅读 5 篇学术文献',
    description: '这项研究计划通过阅读和比较文献，理解推理、视觉定位与反馈如何参与规划。它关注解释、例子与局限，不预先判定哪一种方法最好。',
    steps: [
      { title: '阅读与标注', text: '整理文献中关于推理、视觉定位、反馈和动作调整的相关段落。' },
      { title: '比较与归纳', text: '把相似观点归成主题，同时保留不同解释和不清楚的证据。' },
      { title: '说明适用边界', text: '区分交互式智能体与视觉问答任务，讨论不同任务下的比较限制。' }
    ],
    caveat: '这是研究计划，尚未提供新的实验结果。海报中的寻宝路线用于解释概念。'
  }
};

const resources = [
  {
    id: 'react', short: 'ReAct', topic: 'reasoning', label: '推理与行动',
    title: 'ReAct: Synergizing Reasoning and Acting in Language Models',
    summary: '把推理、行动与观察放进同一个循环，帮助理解智能体如何使用行动后的信息。',
    role: '交互式智能体的相关研究',
    url: 'https://arxiv.org/abs/2210.03629'
  },
  {
    id: 'deps', short: 'DEPS', topic: 'planning', label: '规划与反馈',
    title: 'Describe, Explain, Plan and Select: Interactive Planning with Large Language Models Enables Open-World Multi-Task Agents',
    summary: '关注开放世界任务中的交互式规划，以及反馈与计划调整之间的关系。',
    role: '交互式智能体的相关研究',
    url: 'https://arxiv.org/abs/2302.01560'
  },
  {
    id: 'cogagent', short: 'CogAgent', topic: 'vision', label: '视觉与界面',
    title: 'CogAgent: A Visual Language Model for GUI Agents',
    summary: '把视觉理解与图形界面中的动作联系起来，帮助理解如何找到正确的交互对象。',
    role: '图形界面智能体的相关研究',
    url: 'https://arxiv.org/abs/2312.08914'
  },
  {
    id: 'multimodal-cot', short: 'Multimodal CoT', topic: 'vision', label: '视觉推理',
    title: 'Multimodal Chain-of-Thought Reasoning in Language Models',
    summary: '研究视觉问答中的推理。这里把它作为背景材料，与需要实际执行动作的任务区分。',
    role: '背景材料：视觉问答',
    url: 'https://arxiv.org/abs/2302.00923'
  }
];

const stage = (name, title, text, x, y, kind = 'normal') => ({ name, title, text, x, y, kind });

function simulate({ mode, obstacle }) {
  const stages = [
    stage('goal', '先确定目标', '目标是抵达宝藏。每次行动，都要围绕这个目标展开。', 14, 80),
  ];

  if (mode === 'reasoning') {
    stages.push(
      stage('think', '有了步骤，还要找对对象', '它想好了“过桥、登上平台、到达宝藏”，但还没有把指令与画面里的正确石桥对应起来。', 27, 66),
      stage('wrong', '这次选错了桥', '在这个简化场景中，只有抽象步骤还不够：计划指向了错误的对象，需要重新识别画面。', 11, 48, 'warning')
    );
    return {
      mode, obstacle, stages,
      outcome: { status: 'needs-grounding', title: '下一步：补充视觉信息', text: '思考给出步骤，视觉定位帮助这些步骤找到正确的对象。' }
    };
  }

  stages.push(stage('see', '找到桥，也找到宝藏', '把“石桥”和“宝藏”与画面中的位置对应起来，确认行动要指向的对象。', 27, 66));

  if (mode === 'vision') {
    stages.push(stage('wait', '看见目标，还需要安排动作', '在这个简化场景中，智能体认出了对象，但还没有安排跨越平台的先后顺序。', 43, 49, 'warning'));
    return {
      mode, obstacle, stages,
      outcome: { status: 'needs-planning', title: '下一步：把对象连成计划', text: '识别出目标之后，还需要决定先做什么、后做什么。' }
    };
  }

  stages.push(stage('plan', '把目标拆成一条路线', '先到石桥，再经过中间平台，最后靠近宝藏。现在，识别出的对象有了行动顺序。', 43, 49));

  if (obstacle) {
    stages.push(
      stage('blocked', '行动反馈：前方有落石', '原来的路线暂时走不通。智能体根据新的观察，检查原计划。', 56, 42, 'warning'),
      stage('replan', '根据反馈，调整下一步', '保留“抵达宝藏”的目标，改走旁边的平台。规划可以随着环境变化而更新。', 66, 47)
    );
  } else {
    stages.push(stage('feedback', '行动之后，再检查一次', '观察桥是否可通行、位置是否正确，确认原计划仍然适用。', 66, 39));
  }

  stages.push(stage('finish', '抵达宝藏', '在这段教学示意中，推理、视觉定位、行动与反馈构成了一次完整的规划过程。', 82, 26, 'success'));
  return {
    mode, obstacle, stages,
    outcome: { status: 'complete', title: '这次旅程完成了', text: obstacle ? '目标不变，路线可以根据反馈调整。' : '理解目标，找到对象，执行计划，再检查反馈。' }
  };
}

const $ = selector => document.querySelector(selector);
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#icon-' + name + '"/></svg>';
const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

const menuToggle = $('.menu-toggle');
menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(expanded));
  menuToggle.setAttribute('aria-label', expanded ? '关闭导航' : '打开导航');
  $('#main-nav').classList.toggle('open', expanded);
});
$('#main-nav').addEventListener('click', event => {
  if (event.target.closest('a')) {
    $('#main-nav').classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', '打开导航');
  }
});

{
  const data = content;
  for (const concept of data.concepts) {
    const node = $('[data-concept="' + concept.id + '"]');
    if (node) node.textContent = concept.description;
  }
  $('#research-question').textContent = data.question;
  $('#research-description').textContent = data.research.description;
}

function loadResources(topic = 'all') {
  const list = $('#resource-list');
  list.setAttribute('aria-busy', 'false');
  const items = resources.filter(item => topic === 'all' || item.topic === topic);
  list.innerHTML = items.length ? items.map(item =>
    '<article class="resource-card"><div class="resource-card-top"><h4>' + escape(item.short) +
    '</h4><span class="resource-topic">' + escape(item.label) +
    '</span></div><p class="resource-title" lang="en">' + escape(item.title) +
    '</p><p class="resource-summary">' + escape(item.summary) +
    '</p><div class="resource-bottom"><span class="resource-role">' + escape(item.role) +
    '</span><a class="resource-link" href="' + escape(item.url) +
    '" target="_blank" rel="noopener noreferrer" aria-label="阅读 ' + escape(item.short) +
    ' 原文（新窗口）">阅读原文' + icon('external') + '</a></div></article>'
  ).join('') : '<p class="resource-loading">这个分类暂时没有文献。</p>';
}
loadResources();
for (const filter of document.querySelectorAll('[data-topic]')) {
  filter.addEventListener('click', () => {
    for (const item of document.querySelectorAll('[data-topic]')) item.setAttribute('aria-pressed', String(item === filter));
    loadResources(filter.dataset.topic);
  });
}

let simulation = null;
let currentStage = 0;
function resetMap() {
  $('#map-agent').style.setProperty('--x', '14%');
  $('#map-agent').style.setProperty('--y', '80%');
  $('#map-status').innerHTML = '<span></span>等待你来规划路线';
  $('#quest-map').dataset.kind = 'normal';
  $('#map-obstacle').hidden = true;
}

function renderStage() {
  const stage = simulation.stages[currentStage];
  const last = currentStage === simulation.stages.length - 1;
  $('#map-agent').style.setProperty('--x', stage.x + '%');
  $('#map-agent').style.setProperty('--y', stage.y + '%');
  $('#quest-map').dataset.kind = stage.kind;
  $('#map-status').innerHTML = '<span></span>' + escape(stage.title);
  $('#map-obstacle').hidden = !simulation.obstacle || !['blocked', 'replan', 'finish'].includes(stage.name) || simulation.mode !== 'combined';
  $('#simulation-result').innerHTML =
    '<div class="trace-layout"><div class="trace-copy"><div class="trace-eyebrow">第 ' +
    (currentStage + 1) + ' 步 / 共 ' + simulation.stages.length + ' 步' +
    (last ? ' · ' + escape(simulation.outcome.title) : '') +
    '</div><h3>' + escape(stage.title) + '</h3><p>' + escape(stage.text) +
    '</p><div class="trace-progress" aria-hidden="true">' +
    simulation.stages.map((_, index) => '<span class="' + (index <= currentStage ? 'active' : '') + '"></span>').join('') +
    '</div></div><div class="trace-actions">' +
    (last ? '<button type="button" class="button trace-next" id="restart-trace">再看一遍' + icon('play') + '</button>' :
      '<button type="button" class="button trace-next" id="next-stage">查看下一步' + icon('arrow') + '</button>') +
    '<button type="button" class="trace-reset" id="reset-trace">重置实验</button></div></div>';

  $('#next-stage')?.addEventListener('click', () => {
    currentStage++;
    renderStage();
    ($('#next-stage') || $('#restart-trace')).focus({ preventScroll: true });
  });
  $('#restart-trace')?.addEventListener('click', () => {
    currentStage = 0;
    renderStage();
    $('#next-stage').focus({ preventScroll: true });
  });
  $('#reset-trace').addEventListener('click', () => {
    simulation = null;
    currentStage = 0;
    resetMap();
    $('#simulation-result').innerHTML = '<div class="result-intro">' + icon('route') +
      '<div><strong>换一个组合，再试一次。</strong><p>观察缺少视觉信息或动作顺序时，这段教学场景会怎样变化。</p></div></div>';
    $('#run-button').focus({ preventScroll: true });
  });
}

$('#simulation-form').addEventListener('submit', event => {
  event.preventDefault();
  const error = $('#simulation-error');
  const run = $('#run-button');
  error.hidden = true;
  run.disabled = true;
  run.querySelector('span').textContent = '正在生成行动过程…';
  try {
    const data = new FormData(event.currentTarget);
    simulation = simulate({ mode: data.get('mode'), obstacle: data.get('obstacle') === 'on' });
    currentStage = 0;
    renderStage();
  } catch (failure) {
    error.textContent = failure.message + ' 请刷新页面后重新运行。';
    error.hidden = false;
  } finally {
    run.disabled = false;
    run.querySelector('span').textContent = '重新运行规划';
  }
});

const dialog = $('#poster-dialog');
for (const button of [$('#open-poster'), $('#poster-thumbnail')]) {
  button.addEventListener('click', () => {
    const image = dialog.querySelector('img');
    if (!image.hasAttribute('src')) image.src = image.dataset.src;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
  });
}
$('#close-poster').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => { document.body.style.overflow = ''; });
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
