import { site } from '../../site.config.ts';

const number = site.contact.phone;

/** 联系电话的几种写法，都从 site.config.ts 的号码算出来；没填号码时是 null */
export const phone = number
  ? {
      text: number,
      /** 显示时分成几段，好念 */
      parts: number.match(/^(\d{3})(\d{4})(\d{4})$/)?.slice(1) ?? [number],
      url: `tel:${number}`,
      international: `+86${number}`,
    }
  : null;
