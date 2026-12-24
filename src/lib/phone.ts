import { lang, site } from '../../site.config.ts';

const number = site.contact.phone;
const abroad = lang === 'en';

/** 联系电话的几种写法，都从 site.config.ts 的号码算出来；没填号码时是 null */
export const phone = number
  ? {
      /** 复制出来的。英文站的读者在国外，要带国家号 */
      text: abroad ? `+86${number}` : number,
      /** 显示时分成几段，好念 */
      parts: [...(abroad ? ['+86'] : []), ...(number.match(/^(\d{3})(\d{4})(\d{4})$/)?.slice(1) ?? [number])],
      url: abroad ? `tel:+86${number}` : `tel:${number}`,
      international: `+86${number}`,
    }
  : null;
