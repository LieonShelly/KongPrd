# 原型模板

复制本目录，重命名为原型 slug（例：`checkin-v2`），然后：

1. 修改 `index.tsx` 的默认导出组件；文件名必须保持 `index.tsx`。
2. 在同目录新增 CSS 文件并通过 `import './xxx.css'` 引入。
3. 用 `src/components/PrototypeKit.tsx` 里的 `ProtoPage / ProtoSection / ProtoCard / ProtoButton / ProtoPill` 搭页面。
4. 在 `src/prototypes/registry.ts` 的 `prototypes` 数组里登记 slug、标题、简介和 `load`。
5. 运行 `npm run check` 和 `npm run build`，都通过后再提交。

约束：

- 只用 React 函数组件 + TypeScript，默认导出。
- 不新增依赖、不使用组件库、不写死颜色；颜色用 `var(--accent)` 等 CSS 变量。
- 不自建路由；页面之间的跳转由外壳的列表页负责。
- 示例数据放在同目录的 `data.ts`，不要请求真实接口。
