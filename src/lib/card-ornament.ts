import type { DemoKey } from "../types";

export function buildCardOrnament(T: any, key: DemoKey, animate: (mesh: any, kind: string) => void) {
  const group = new T.Group();
  group.position.set(0, -0.23, 0.045);
  group.scale.setScalar(0.14);
  const ink = 0x304450, cream = 0xfff2ce, gold = 0xefb54e, coral = 0xe47775, teal = 0x398c81;
  function mesh(shape: any, color: number, x: number, y: number, z: number) {
    const item = new T.Mesh(shape, new T.MeshBasicMaterial({ color, side: T.DoubleSide }));
    item.position.set(x, y, z);
    group.add(item);
    return item;
  }
  function box(w: number, h: number, d: number, color: number, x=0, y=0, z=0) {
    return mesh(new T.BoxGeometry(w,h,d), color,x,y,z);
  }
  function oval(w: number,h: number,d: number,color: number,x: number,y: number,z: number) {
    const item = mesh(new T.SphereGeometry(1,18,12),color,x,y,z);
    item.scale.set(w,h,d);
    return item;
  }
  function stroke(points: number[][], radius: number, color: number) {
    const curve = new T.CatmullRomCurve3(points.map(([x,y,z]) => new T.Vector3(x,y,z)));
    return mesh(new T.TubeGeometry(curve,24,radius,8,false),color,0,0,0);
  }
  function photo(x:number,y:number,z:number) {
    box(.72,.85,.05,0xfffcf2,x,y,z);
    box(.60,.59,.02,0x97c7cc,x,y+.05,z+.04);
    oval(.08,.08,.02,gold,x+.15,y+.19,z+.06);
    oval(.27,.11,.02,teal,x,y-.11,z+.06);
  }
  function flower(x:number,y:number,color:number) {
    stroke([[0,-.45,.1],[x*.6,.04,.1],[x,y,.12]],.026,teal);
    for(let i=0;i<6;i++) {
      const a=i*Math.PI/3;
      oval(.13,.13,.07,color,x+.13*Math.cos(a),y+.13*Math.sin(a),.16);
    }
    oval(.09,.09,.08,gold,x,y,.22);
  }
  let reveal: ((progress: number) => void) | undefined;
  switch(key) {
    case "interactive": {
      box(1.22,.7,.55,teal,0,-.21);
      box(.18,.71,.57,gold,0,-.21);
      const lid=box(1.33,.20,.62,0x55aea0,-.12,.45);
      const cover = new T.Group();
      group.add(cover);
      cover.add(lid);
      for(const sign of [-1,1]) {
        cover.add(stroke([[0,.57,.14],[sign*.33,.82,.14],[sign*.46,.67,.14],[0,.57,.14]],.045,gold));
      }
      const confetti = new T.Group();
      group.add(confetti);
      reveal = progress => {
        cover.position.set(.12 - .35*progress,-.20 + .62*progress,.05);
        cover.rotation.z = .38*progress;
        confetti.visible = progress > .15;
        confetti.scale.setScalar(progress);
      };
      for(let i=0;i<8;i++) {
        const a=i*2.4;
        const piece=box(.08,.14,.035,[gold,coral,teal][i%3],Math.cos(a)*.94,.26+Math.sin(a)*.44,.24);
        confetti.add(piece);
        animate(piece,"confetti");
      }
      break;
    }
    case "songs": {
      photo(-.44,.05,0);
      const disc=mesh(new T.CylinderGeometry(.56,.56,.09,56),ink,.38,0,.14);
      disc.rotation.x=Math.PI/2;
      for(const r of [.45,.38,.31]) mesh(new T.TorusGeometry(r,.009,6,48),0x68717e,.38,0,.20);
      const label=mesh(new T.CircleGeometry(.19,28),0xbba7dd,.38,0,.21);
      const mark=box(.08,.035,.01,cream,.38,.10,.23);
      label.attach(mark);
      animate(label,"spin");
      break;
    }
    case "receipt": {
      box(.95,1.28,.07,cream);
      for(let i=0;i<7;i++) {
        const tooth=box(.096,.096,.07,cream,-.40+i*.133,-.63);
        tooth.rotation.z=Math.PI/4;
      }
      box(.57,.075,.02,ink,0,.44,.05);
      for(let i=0;i<4;i++) {
        box(.34-i*.04,.035,.02,ink,-.19,.24-i*.15,.05);
        box(.15,.035,.02,ink,.24,.24-i*.15,.05);
      }
      for(let i=0;i<14;i++) box(i%3===0?.035:.014,.14,.015,ink,-.32+i*.049,-.44,.05);
      animate(box(.74,.022,.014,teal,0,-.44,.075),"scan");
      break;
    }
    case "memory": {
      box(1.7,.88,.06,0xc9e3c2);
      const route=[[-.69,-.19,.08],[-.30,.14,.08],[.06,-.07,.08],[.54,.22,.08]];
      stroke(route,.027,cream);
      const traveler = oval(.055,.055,.045,gold,0,0,0);
      traveler.userData.route = new T.CatmullRomCurve3(route.map(([x,y,z]) => new T.Vector3(x,y,z+.07)));
      animate(traveler,"travel");
      for(const [x,y] of [route[0],route[2],route[3]]) {
        mesh(new T.ConeGeometry(.075,.17,12),coral,x,y+.07,.12).rotation.z=Math.PI;
        oval(.095,.095,.05,coral,x,y+.18,.12);
        oval(.035,.035,.02,cream,x,y+.18,.17);
      }
      photo(-.66,.43,-.06);
      break;
    }
    case "sorry": {
      box(1.23,.65,.10,0xc67c77,0,-.15);
      const letter = new T.Group();
      group.add(letter);
      letter.add(box(.98,.8,.045,cream,0,.15,.07));
      for(let i=0;i<3;i++) letter.add(box(.62-i*.10,.028,.02,ink,0,.4-i*.12,.10));
      box(1.24,.54,.055,0xe9a29a,0,-.22,.14);
      stroke([[-.60,.04,.18],[0,-.27,.18],[.60,.04,.18]],.017,0xb56265);
      const flap = mesh(new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(
        [-.62,0,0, .62,0,0, 0,-.34,.015],3)),0xd98482,0,.055,.20);
      const seal = oval(.095,.095,.035,0xa7474e,0,-.20,.235);
      reveal = progress => {
        flap.rotation.x = -progress*Math.PI*.88;
        seal.visible = progress < .10;
        letter.scale.y = .55 + .45*progress;
        letter.position.y = -.27 + .65*progress;
      };
      for(let i=0;i<4;i++) animate(oval(.065,.11,.035,coral,i%2?.82:-.8,i*.21-.28,.18),"float");
      break;
    }
    case "birthday": {
      for(let i=0;i<2;i++) {
        const r=.65-i*.2, y=-.29+i*.30;
        mesh(new T.CylinderGeometry(r,r,.30,40),i?coral:0xd29870,0,y,0);
        mesh(new T.CylinderGeometry(r+.014,r+.014,.09,40),cream,0,y+.12,0);
      }
      const flames = new T.Group();
      group.add(flames);
      for(const x of [-.24,0,.24]) {
        box(.055,.25,.055,teal,x,.31,.02);
        const flame = oval(.047,.095,.05,gold,x,.51,.02);
        flames.add(flame);
        animate(flame,"float");
      }
      const smoke = oval(.08,.09,.06,0xcecbc5,0,.56,.04);
      reveal = progress => {
        flames.visible = progress < .08;
        smoke.visible = progress > .08 && progress < .96;
        smoke.position.y = .56 + progress*.45;
        smoke.scale.setScalar(.09*(1-progress));
      };
      group.rotation.x=.16;
      break;
    }
    case "graduation": {
      photo(-.58,-.07,0);
      mesh(new T.CylinderGeometry(.30,.24,.27,28),ink,.25,.08,.16);
      const board=box(.87,.87,.08,0x333253,.25,.33,.22);
      board.rotation.order="YXZ"; board.rotation.x=-.96; board.rotation.z=Math.PI/4;
      stroke([[.25,.33,.29],[.82,.28,.23],[.85,-.02,.20]],.024,gold);
      const tassel = mesh(new T.ConeGeometry(.06,.2,10),gold,.85,-.02,.20);
      tassel.geometry.translate(0,-.1,0);
      animate(tassel,"sway");
      const scroll=mesh(new T.CylinderGeometry(.11,.11,.85,20),cream,.35,-.40,.22);
      scroll.rotation.z=1.31;
      mesh(new T.CylinderGeometry(.119,.119,.14,20),coral,.35,-.40,.22).rotation.z=1.31;
      break;
    }
    case "festive": {
      flower(-.43,.22,coral); flower(.42,.29,0xffcf85); flower(0,.52,0xe7828f);
      const bouquet = new T.Group();
      bouquet.add(...group.children.slice());
      group.add(bouquet);
      animate(bouquet,"sway");
      mesh(new T.CylinderGeometry(.48,.32,.46,28),0xdba86b,0,-.29,.12);
      mesh(new T.CylinderGeometry(.45,.41,.10,28),teal,0,-.22,.12);
      break;
    }
  }
  reveal?.(0);
  return { group, reveal };
}
