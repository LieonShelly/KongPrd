export type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  time: string
}

export type Session = {
  id: string
  title: string
  entryMode: '聊聊自己' | '帮我应对一件事'
  time: string
  status: '进行中' | '已完成'
  messages: Message[]
}

export const session: Session = {
  id: 'sess_8f3a2c91d4',
  title: '最近总是睡不好',
  entryMode: '聊聊自己',
  time: '12-30 22:14',
  status: '已完成',
  messages: [
    { id: 'm1', role: 'user', content: '最近总是睡不好，躺下脑子还在转。', time: '22:14' },
    { id: 'm2', role: 'assistant', content: '听起来白天的事还在替你值班。最近哪件事最常在夜里回来？', time: '22:14' },
    { id: 'm3', role: 'user', content: '工作上的一个汇报，总怕讲不好。', time: '22:15' },
    { id: 'm4', role: 'assistant', content: '如果只做一件小事，让明天的汇报轻一点，你会选什么？', time: '22:16' },
    { id: 'm5', role: 'user', content: '今晚先把要讲的三句话写下来。', time: '22:17' },
  ],
}

export const sessions: Session[] = [
  session,
  {
    id: 'sess_1b7c0e55aa',
    title: '和朋友的一次误会',
    entryMode: '帮我应对一件事',
    time: '12-29 20:03',
    status: '已完成',
    messages: [
      { id: 'a1', role: 'user', content: '昨天和朋友吵了一架，到现在没说话。', time: '20:03' },
      { id: 'a2', role: 'assistant', content: '你现在更想先把话说清楚，还是先让自己缓一缓？', time: '20:03' },
    ],
  },
  {
    id: 'sess_77d2f9c301',
    title: '今天没什么力气',
    entryMode: '聊聊自己',
    time: '12-28 18:40',
    status: '进行中',
    messages: [
      { id: 'b1', role: 'user', content: '今天整个人都提不起劲。', time: '18:40' },
    ],
  },
]

export const shareTargets = ['AirDrop', '微信', '邮件', '存到文件']
