import { site } from '../../site.config.ts';

const number = site.contact.phone;

/** 联系电话的几种写法，都从 site.config.ts 的号码算出来；没填号码时是 null */
export const phone = number
  ? {
      text: number.replace(/^(\d{3})(\d{4})(\d{4})$/, '$1 $2 $3'),
      url: `tel:${number}`,
      international: `+86${number}`,
    }
  : null;
