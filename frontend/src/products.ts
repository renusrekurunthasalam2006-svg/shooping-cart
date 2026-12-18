function product(id: string, name: string, category: string, rupees: number, description: string) {
  return { id, name, category, priceInPaise: rupees * 100, description, image: '/images/' + id + '.jpg' }
}

export const products = [
  product('1','Studio Wireless','Electronics',3499,'Over-ear headphones with soft cushions and a matte black finish.'),
  product('3','Orbit Smartwatch','Electronics',4299,'A round display paired with a lightweight white sport strap.'),
  product('2','Velocity Runner','Fashion',2899,'A breathable red knit upper with matching laces and a cushioned sole.'),
  product('6','Sage Flask','Home',899,'A reusable bottle with a smooth green finish and a twist cap.'),
  product('9','Instant Camera','Electronics',6499,'A retro instant camera for pocket-sized prints.'),
  product('4','Quilted Crossbody','Accessories',2499,'A compact black shoulder bag with a gold-tone chain.'),
  product('5','Sol Sunglasses','Accessories',1299,'Slim metal frames with round tinted lenses.'),
  product('7','Noir Eau de Parfum','Beauty',3399,'A warm evening fragrance with woody base notes.'),
  product('8','Air Notebook','Electronics',54999,'A slim silver notebook with a full-width keyboard.'),
  product('10','Essential Crew','Fashion',699,'A classic white crew-neck tee with a relaxed fit.'),
  product('11','Metro Backpack','Accessories',1899,'A navy day pack with a separate front zip pocket.'),
  product('12','Focus Headphones','Electronics',3999,'Padded ear cups and an adjustable headband for long listening sessions.'),
  product('13','Halo Pendant','Home',1499,'A simple hanging lamp with a white shade for focused light.'),
  product('14','Sunday Mug','Home',399,'A white ceramic mug with a generous curved handle.'),
  product('15','Pace Trainer','Fashion',3299,'All-black lace-up trainers with a sculpted sole.'),
  product('16','Classic Chronograph','Accessories',5999,'A traditional analogue watch with a brown strap.')
]

const currency = new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0})
export const price = (paise: number) => currency.format(paise / 100)
