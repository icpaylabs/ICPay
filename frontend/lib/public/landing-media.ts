import {
  CLOUDINARY_TRANSFORMS,
  cloudinaryImage,
} from "@/lib/public/cloudinary"
import { PAGE_IMAGES } from "@/lib/public/page-images"

const HERO_BANNER_RAW =
  "https://res.cloudinary.com/dn2ycbmrc/image/upload/v1793421231/icpayWallet_ovlwhv.webp"
const ICBUCKET_RAW =
  "https://res.cloudinary.com/dn2ycbmrc/image/upload/v1793421230/icbucket_ojw8kl.webp"
const ICFALCON_RAW =
  "https://res.cloudinary.com/dn2ycbmrc/image/upload/v1793421777/icfalcon1_w3bepn.webp"

export const LANDING_MEDIA = {
  heroMockup: PAGE_IMAGES.landing.heroPhone,
  heroDesktop: PAGE_IMAGES.landing.heroDesktop,
  laptopMockup: PAGE_IMAGES.landing.laptopMockup,
  bucketMockup: PAGE_IMAGES.icbucket.hero,
  paymentFlow: PAGE_IMAGES.landing.paymentFlow,
  heroBanner: cloudinaryImage(HERO_BANNER_RAW, CLOUDINARY_TRANSFORMS.productCard),
  icbucket: cloudinaryImage(ICBUCKET_RAW, CLOUDINARY_TRANSFORMS.productCard),
  icfalcon: cloudinaryImage(ICFALCON_RAW, CLOUDINARY_TRANSFORMS.productCard),
  icbucketIntegratePoster: PAGE_IMAGES.icbucket.videoPoster,
  ogImage: cloudinaryImage(HERO_BANNER_RAW, CLOUDINARY_TRANSFORMS.og),
} as const
