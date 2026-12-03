import { ProtoCard, ProtoPage, ProtoSection } from '../../components/PrototypeKit'

/**
 * 原型模板：复制整个 `_template` 目录并改名后开始写页面。
 * 不要直接修改本目录，也不要把它登记进 registry。
 */
export default function TemplatePrototype() {
  return (
    <ProtoPage
      title="原型标题"
      subtitle="一句话说明这个原型要验证什么问题、面向哪类用户。"
    >
      <ProtoSection title="第一块内容" description="用一句话说明这一块要回答什么。">
        <ProtoCard title="示例卡片" meta="补充信息">
          <p>把需求里的关键界面、状态和文案放进这里。</p>
        </ProtoCard>
      </ProtoSection>
    </ProtoPage>
  )
}
