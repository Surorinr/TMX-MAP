/*
 * TMX MapForge Offline · 地形形态 Worker（3.8.0 新增）
 * 在独立线程中计算 terrain-shapes.js 的形态矩阵，避免大地图（2000×2000 约 5～15 秒）卡住界面；
 * 与 WASM 引擎 Worker 分开，「取消」时只需结束本 Worker，引擎状态不受影响。
 * 消息：{id, action:'preview'|'exact'|'build', opts} → 进度 {id, progress, stage} / 结果 {id, ok, result} / 失败 {id, ok:false, error}
 *   preview = 低分辨率快速轮廓（1:N，先出图）；exact = 与 build 同源的全尺寸结果缩略图 + 整张矩阵（精确预览 / 生成复用）；
 *   build = 正式生成，顺带回传「当前地图」缩略图，供生成结束后卡片显示真实地图。
 */
importScripts('terrain-shapes.js');

/** 全尺寸 build → 1:N 缩略图（与「实际生成」逐格同源） */
function exactThumb(TS, opts) {
  const r = TS.build({ ...opts, stride: 1 });
  const t = TS.thumbFromBuild(r, opts.maxSide || 160);
  const rgba = TS.paint(t.view, t.width, t.height, new Uint8ClampedArray(t.width * t.height * 4), opts.theme);
  return { r, t, rgba };
}

self.onmessage = e => {
  const { id, action, opts } = e.data || {};
  try {
    const TS = self.TerrainShapes;
    if (action === 'preview') {
      // 快速轮廓预览：低分辨率网格，先出图（标注 1:N），随后主线程会用 exact 结果替换
      const r = TS.preview(opts, opts.maxSide || 160);
      const rgba = TS.paint(r.view, r.width, r.height, new Uint8ClampedArray(r.width * r.height * 4), opts.theme);
      self.postMessage({ id, ok: true, result: { width: r.width, height: r.height, stride: r.stride, stats: r.stats, rgba: rgba.buffer } }, [rgba.buffer]);
      return;
    }
    if (action === 'exact') {
      // 精确预览：与 build 完全相同的全尺寸流程，回传整张地形矩阵供主线程缓存，
      // 生成时直接复用（预览即成图，且不额外增加生成耗时）
      const { r, t, rgba } = exactThumb(TS, opts);
      self.postMessage({ id, ok: true, result: {
        width: t.width, height: t.height, stride: t.stride, stats: r.stats,
        rgba: rgba.buffer, data: r.data.buffer, dataWidth: r.width, dataHeight: r.height
      } }, [rgba.buffer, r.data.buffer]);
      return;
    }
    if (action === 'build') {
      let last = 0;
      const onProgress = (stage, f) => {
        const now = Date.now();
        if (now - last < 120) return;
        last = now;
        self.postMessage({ id, stage, progress: stage === 'terrain' ? f * 0.8 : 0.8 + Math.min(1, f) * 0.2 });
      };
      const r = TS.build({ ...opts, onProgress });
      // 顺带回传「当前地图」缩略图：生成结束后形态卡片直接显示这张真实地图，
      // 不再跳到下一个随机种子的预览
      const t = TS.thumbFromBuild(r, opts.maxSide || 160);
      const rgba = TS.paint(t.view, t.width, t.height, new Uint8ClampedArray(t.width * t.height * 4), opts.theme);
      self.postMessage({ id, ok: true, result: {
        width: r.width, height: r.height, data: r.data, stats: r.stats,
        thumb: { width: t.width, height: t.height, stride: t.stride, rgba: rgba.buffer, stats: r.stats }
      } }, [r.data.buffer, rgba.buffer]);
      return;
    }
    throw new Error('未知操作：' + action);
  } catch (err) {
    self.postMessage({ id, ok: false, error: String((err && err.message) || err) });
  }
};
