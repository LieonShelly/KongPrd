import {
  ProtoButton,
  ProtoCard,
  ProtoPage,
  ProtoPill,
  ProtoSection,
} from '../../components/PrototypeKit'
import './demo.css'

export default function DemoPrototype() {
  return (
    <ProtoPage
      title="每日 Check-in"
      subtitle="示例原型：当天状态、身体扫描入口与记录回溯。所有数据均为演示用的假数据。"
    >
      <ProtoSection title="今天的你" description="用一个问题开始，避免让用户面对空白页。">
        <div className="demo-hero">
          <div>
            <ProtoPill tone="accent">第 3 天</ProtoPill>
            <h3 className="demo-hero__title">现在，身体感觉怎么样？</h3>
            <p className="demo-hero__desc">不用想太久，凭第一感觉选一个。</p>
          </div>
          <div className="demo-hero__actions">
            <ProtoButton>开始 Check-in</ProtoButton>
            <ProtoButton variant="ghost">稍后再来</ProtoButton>
          </div>
        </div>
      </ProtoSection>

      <ProtoSection title="快速入口" description="三张卡片对应三个高频动作。">
        <div className="demo-grid">
          <ProtoCard title="身体扫描" meta="约 3 分钟" tone="accent">
            <p>从头顶到脚尖，逐段记录紧张与放松。</p>
          </ProtoCard>
          <ProtoCard title="记录今天" meta="一句话即可">
            <p>写下此刻最想留下的一件事，不需要完整。</p>
          </ProtoCard>
          <ProtoCard title="看看这一周" meta="7 天光谱">
            <p>回看最近七天的状态起伏，找到重复出现的线索。</p>
          </ProtoCard>
        </div>
      </ProtoSection>

      <ProtoSection title="最近记录">
        <ul className="demo-timeline">
          <li>
            <ProtoPill tone="success">稳定</ProtoPill>
            <span>今天 09:20 · 肩颈比昨天松一些</span>
          </li>
          <li>
            <ProtoPill tone="warning">疲惫</ProtoPill>
            <span>昨天 22:40 · 下班后头有点沉</span>
          </li>
          <li>
            <ProtoPill>平静</ProtoPill>
            <span>前天 08:05 · 起床时呼吸很顺</span>
          </li>
        </ul>
      </ProtoSection>
    </ProtoPage>
  )
}
