export default function AfterPractice({ record, finish }: { record: () => void; finish: () => void }) {
  return <main><section id="listen-done">
    <h1>此刻，你在这里。</h1>
    <p>准备好了，就慢慢把视线带回屏幕。</p>
    <button className="primary" id="to-record" onClick={record}>记录此刻的身体感受</button>
    <button className="secondary" id="no-record" onClick={finish}>直接结束</button>
  </section></main>
}
