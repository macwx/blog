<template>
  <div class="wrap page-body">
    <div class="nf-card surface-card">
      <p class="kicker">404 · NOT FOUND</p>
      <h1>页面走丢了</h1>
      <p>你访问的链接可能已被移动或删除。不如回到首页，或去看看最新文章。</p>
      <div class="nf-actions">
        <router-link to="/" class="btn btn-primary">返回首页</router-link>
        <router-link to="/archives" class="btn btn-ghost">浏览文章归档</router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
.nf-card { max-width: 640px; margin: 40px auto; padding: 48px 36px; text-align: center; }
.nf-card .kicker { justify-content: center; }
.nf-card h1 { margin: 16px 0 12px; font-size: 32px; font-weight: 800; }
.nf-card p { color: var(--muted); font-size: 15px; }
.nf-actions { margin-top: 28px; display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; }
</style>
