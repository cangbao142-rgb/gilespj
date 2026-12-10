// 背景装饰：编辑部风格只保留极淡的滚动文字水印（知行合一 / 顺势而为）。
// 原浮动光球、鼠标光晕已移除 —— 与编辑风不符，且常驻 requestAnimationFrame 在移动端浪费性能。
export function BackgroundPattern() {
  return (
    <>
      <div className="aurora" aria-hidden="true" />
      <div className="page-pattern" aria-hidden="true">
        {Array.from({ length: 25 }).map((_, i) => (
          <div className="pattern-row" key={i}>
            {Array.from({ length: 8 }).map((_, j) => (
              <span className="pattern-text" key={j}>
                {i % 2 === 0 ? "知 行 合 一" : "顺 势 而 为"}
              </span>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
