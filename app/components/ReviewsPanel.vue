<script setup>
import { computed } from 'vue'

// 原站评论数据
const reviews = [
  { avatar: 'https://gamehub.xiaoji.com/assets/dde875f8c3.webp', name: 'Beeflot Wu', text: '支持 steam 登录、下载正版、steam 云存档，还能解锁成就和掉卡，还能更新游戏……' },
  { avatar: 'https://gamehub.xiaoji.com/assets/da38f1538d.webp', name: '觉势行者', text: '手机玩 steam 游戏很方便' },
  { avatar: 'https://gamehub.xiaoji.com/assets/464c3f1ca4.webp', name: 'yaoming han', text: '软件非常好，对于其他的 PC 模拟器想要搞好它简直是太难了，而这个非常的简单。' },
  { avatar: 'https://gamehub.xiaoji.com/assets/18e8273e73.webp', name: '尤子然', text: '模拟 PC 玩 galgame，太爽了' },
  { avatar: 'https://gamehub.xiaoji.com/assets/c7ca14e390.webp', name: '蔣承翰', text: '……就可以從 steam 下載 steam 上面的遊戲玩了，跟電腦無縫連結' },
  { avatar: 'https://gamehub.xiaoji.com/assets/83533dda7a.webp', name: 'Edge MC', text: '非常好软件，能玩欧卡2……' },
  { avatar: 'https://gamehub.xiaoji.com/assets/651c7b61b9.webp', name: 'yenting chen', text: '……這玩意簡直是神器' },
  { avatar: 'https://gamehub.xiaoji.com/assets/28f876e1b2.webp', name: '胡毅鋒', text: '……不過話又說回來了，是真的好用' },
]

const mid = Math.ceil(reviews.length / 2)
const rows = computed(() => {
  const top = reviews.slice(0, mid)
  const bottom = reviews.slice(mid)
  return [
    [...top, ...top, ...top, ...top],
    [...bottom, ...bottom, ...bottom, ...bottom],
  ]
})
</script>

<template>
  <section class="reviews">
    <div class="rv-wrap">
      <div
        v-for="(row, ri) in rows"
        :key="ri"
        :class="['rv-row', ri ? 'r2' : '']"
      >
        <div v-for="(r, i) in row" :key="i" class="rv">
          <div class="who">
            <img :src="r.avatar" :alt="r.name" width="40" height="40" loading="lazy">
            <div>
              <div class="nm">{{ r.name }}</div>
              <div class="st">★★★★★</div>
            </div>
          </div>
          <p>{{ r.text }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.reviews {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 80px 0;
  overflow: hidden;
  background: #0b0c0e;
}

.rv-wrap {
  width: 100%;
  mask-image: linear-gradient(90deg, transparent 9%, #000 18% 82%, transparent 91%);
  -webkit-mask-image: linear-gradient(90deg, transparent 9%, #000 18% 82%, transparent 91%);
}

.rv-row {
  display: flex;
  gap: 20px;
  width: max-content;
  margin-bottom: 20px;
  animation: slide 80s linear infinite;
}

.rv-row.r2 {
  animation-duration: 90s;
  animation-direction: reverse;
}

.rv-row:hover { animation-play-state: paused; }

.rv {
  width: 380px;
  flex: none;
  padding: 24px;
  border-radius: 18px;
  background: #0e0e11;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.1);
  transition: background .3s, box-shadow .3s;
}

.rv:hover {
  background: #141418;
  box-shadow: inset 0 0 0 1px rgba(212,255,58,.35);
}

.who {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.who img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  background: #222;
}

.nm { color: #fff; font-size: 15px; font-weight: 500; }
.st { color: #f5c518; letter-spacing: 2px; font-size: 12px; line-height: 1.4; }
.rv p { color: #a6a7b3; font-size: 15px; line-height: 1.75; margin: 0; }

@keyframes slide {
  to { transform: translateX(-50%); }
}

@media (prefers-reduced-motion: reduce) {
  .rv-row { animation: none; }
  .rv-wrap { overflow-x: auto; mask-image: none; -webkit-mask-image: none; }
}

@media (max-width: 680px) {
  .reviews { padding: 56px 0; }
  .rv { width: 290px; padding: 18px; }
  .rv p { font-size: 14px; }
}
</style>
