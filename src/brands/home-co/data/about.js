// Copy and images for the About page (6.1). Where the mobile frame words something differently,
// the mobile wording sits next to the desktop one.
import closing from '../assets/images/about-closing.webp'
import hero from '../assets/images/about-hero.webp'
import lookCooking from '../assets/images/about-look-cooking.webp'
import lookJollof from '../assets/images/about-look-jollof.webp'
import lookPlates from '../assets/images/about-look-plates.webp'
import mobileHero from '../assets/images/about-m-hero.webp'
import whyCollection from '../assets/images/about-why-collection.webp'
import whyDelivery from '../assets/images/about-why-delivery.webp'
import whyPayment from '../assets/images/about-why-payment.webp'
import whySupport from '../assets/images/about-why-support.webp'
import chatIcon from '../assets/icons/about-m-chat-20.svg'
import packageIcon from '../assets/icons/about-m-package-20.svg'
import phoneIcon from '../assets/icons/about-m-phone-20.svg'
import truckIcon from '../assets/icons/about-m-truck-20.svg'

export const aboutHero = {
  image: hero,
  mobileImage: mobileHero,
  eyebrow: 'A little more about us',
  title: ['A home is more than', 'just a space.'],
  cta: { label: 'Shop the collection', to: '/shop' },
  stat: { value: '12,400+', label: 'homes across Ghana' },
}

export const aboutStory = {
  label: 'Our story',
  lead: 'HOME & CO. is your destination for thoughtfully selected kitchen, dining and home essentials.',
  leadRest: 'We understand that a home is more than just a space. It is where meals are shared, memories are created and everyday moments become special.',
  body: 'Our goal is to make shopping for your home simple, convenient and enjoyable by bringing together practical products, beautiful designs and everyday essentials in one place. From the heart of your kitchen to the comfort of your living space, we’re here to help you create a home you’ll love.',
  mobile: [
    'HOME & CO. is your destination for thoughtfully selected kitchen, dining and home essentials. A home is where meals are shared, memories are created and everyday moments become special.',
    'Our goal is to make shopping for your home simple, convenient and enjoyable, bringing together practical products, beautiful designs and everyday essentials in one place.',
  ],
}

export const aboutGallery = {
  text: 'From practical kitchen essentials and quality cookware to elegant dining pieces and smart home accessories. Products designed to make your home more functional, comfortable and stylish.',
  left: lookCooking,
  centre: lookJollof,
  right: lookPlates,
}

export const aboutWhy = {
  title: 'Why shop with us?',
  link: { label: 'Shop now', to: '/shop' },
  items: [
    {
      title: 'A carefully selected collection',
      text: 'Discover useful and stylish products for your everyday home needs.',
      mobileText: 'Useful, stylish products for your everyday home needs.',
      image: whyCollection,
      icon: packageIcon,
    },
    {
      title: 'Convenient payment options',
      text: 'Enjoy mobile money and card payments, processed securely.',
      mobileText: 'Mobile money and card payments, processed securely.',
      image: whyPayment,
      icon: phoneIcon,
    },
    {
      title: 'Convenient delivery',
      text: 'Delivered to your chosen address, subject to our delivery coverage.',
      mobileText: 'Delivered to your chosen address, subject to our delivery coverage.',
      image: whyDelivery,
      icon: truckIcon,
    },
    {
      title: 'Customer support',
      text: 'We’re here to help with product enquiries, orders and shopping.',
      mobileText: 'Help with product enquiries, orders and shopping.',
      image: whySupport,
      icon: chatIcon,
    },
  ],
}

export const aboutClosing = {
  image: closing,
  lines: ['Shop smarter.', 'Live beautifully.', 'Feel at home.'],
  cta: { label: 'Start shopping', mobileLabel: 'Shop the collection', to: '/shop' },
}
