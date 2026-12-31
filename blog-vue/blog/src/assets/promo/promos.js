import imgCloudProducts from "@/assets/promo/cloud-products.jpg";
import imgWorkbuddy from "@/assets/promo/workbuddy.jpg";
import imgAdp from "@/assets/promo/adp.jpg";
import imgCrossborder from "@/assets/promo/crossborder.jpg";
import imgCloudbase from "@/assets/promo/cloudbase.jpg";
import tallCloudProducts from "@/assets/promo/tall-cloud-products.jpg";
import tallWorkbuddy from "@/assets/promo/tall-workbuddy.jpg";
import tallAdp from "@/assets/promo/tall-adp.jpg";
import tallCrossborder from "@/assets/promo/tall-crossborder.jpg";
import tallCloudbase from "@/assets/promo/tall-cloudbase.jpg";

const CPS_KEY = "ef718446794dd305325d25d5db35d82c";

const link = (redirect) =>
  `https://cloud.tencent.com/act/cps/redirect?redirect=${redirect}&cps_key=${CPS_KEY}&from=console`;

// 全站共用的推广数据源：悬浮位、侧栏、列表/文章内插都从这里取
export const promos = [
  {
    key: "cloud-products",
    image: imgCloudProducts,
    tallImage: tallCloudProducts,
    title: "腾讯云 云产品精选福利",
    desc: "云服务器、云数据库、COS、CDN、短信等云产品特惠热卖中",
    cta: "立即选购",
    url: link(2446),
  },
  {
    key: "workbuddy",
    image: imgWorkbuddy,
    tallImage: tallWorkbuddy,
    title: "腾讯云 WorkBuddy",
    desc: "全场景 AI 办公工作台，团队旗舰版低至 198 元/月",
    cta: "立即体验",
    url: link(6871),
  },
  {
    key: "adp",
    image: imgAdp,
    tallImage: tallAdp,
    title: "腾讯云 智能体开发平台 ADP",
    desc: "新客首月专属价，最高直降 880 元，一站式构建企业级 Agent",
    cta: "立即体验",
    url: link(6880),
  },
  {
    key: "crossborder",
    image: imgCrossborder,
    tallImage: tallCrossborder,
    title: "腾讯云 Lighthouse 跨境电商特惠",
    desc: "Lighthouse 助力跨境电商业务扬帆出海",
    cta: "立即选购",
    url: link(5333),
  },
  {
    key: "cloudbase",
    image: imgCloudbase,
    tallImage: tallCloudbase,
    title: "腾讯云 CloudBase 云开发",
    desc: "AI 写代码，CloudBase 帮你搞定数据库和服务部署",
    cta: "立即体验",
    url: link(6966),
  },
];

// 官方超窄横幅（1040x100 / 1200x90 原比例，不裁切不变形），用于页脚上方与文章通栏位
import stripCloudProducts from "@/assets/promo/strip-cloud-products.jpg";
import stripCrossborder from "@/assets/promo/strip-crossborder.jpg";
import stripCloudbase from "@/assets/promo/strip-cloudbase.jpg";
import squareCloudProducts from "@/assets/promo/square-cloud-products.jpg";
import squareCrossborder from "@/assets/promo/square-crossborder.jpg";
import squareCloudbase from "@/assets/promo/square-cloudbase.jpg";

export const stripPromos = [
  { ...promos[0], stripImage: stripCloudProducts },
  { ...promos[3], stripImage: stripCrossborder },
  { ...promos[4], stripImage: stripCloudbase },
];

// 官方 345x200 小横幅卡（自带文案与按钮），用于侧栏位
export const squarePromos = [
  { ...promos[0], squareImage: squareCloudProducts },
  { ...promos[3], squareImage: squareCrossborder },
  { ...promos[4], squareImage: squareCloudbase },
];
