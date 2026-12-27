import S01 from '@/sections/S01';
import S02 from '@/sections/S02';
import S03 from '@/sections/S03';
import S04 from '@/sections/S04';
import S05 from '@/sections/S05';
import S07 from '@/sections/S07';
import S08 from '@/sections/S08';
import S09 from '@/sections/S09';
import S10 from '@/sections/S10';
import S12 from '@/sections/S12';
import S17 from '@/sections/S17Home';
import S19 from '@/sections/S19';
import S20, { PartnersOffer as S26, LoyaltyOffer as S27 } from '@/sections/S20';
import S21 from '@/sections/S21';
import S22 from '@/sections/S22';
import S23 from '@/sections/S23';
import S25 from '@/sections/S25';
import S30 from '@/sections/S30';
import S31 from '@/sections/S31';
import S32 from '@/sections/S32';
import { site } from '@/config/site';

const sections = {
  S01,
  S02,
  S03,
  S04,
  S05,
  S07,
  S08,
  S09,
  S10,
  S12,
  S17,
  S19,
  S20,
  S21,
  S22,
  S23,
  S25,
  S26,
  S27,
  S30,
  S31,
  S32,
};

export default function Landing() {
  return site.order.map((id) => {
    const Section = sections[id];
    return <Section key={id} />;
  });
}
