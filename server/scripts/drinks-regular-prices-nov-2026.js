// Drinks re-checked against the shops (founder, 30 Nov 2026: "check the
// prices correctly, sizes, per pack amounts").
//
// About 140 drinks still carried a guessed shop price. Each was looked up on
// the Shoprite, Checkers and Pick n Pay product pages on 30 Nov 2026. Many
// group prices were ABOVE what the shops charge (Castle Lager 24 x 330ml was
// R325.92 with us, R299.99 at Shoprite), and some sizes or case sizes were not
// the ones the shops sell.
//
// What this does, once:
// - Sizes: rows at a size the shops do not sell move to the size they do sell
//   (Stella cans are 410ml; Strongbow, Redd's MXD and Extreme cans are 440ml;
//   Extreme bottles are 275ml; Smirnoff Storm bottles are 300ml; Sol quarts
//   are 660ml). Malibu is sold in cases of 6.
// - Shop price: the REGULAR price for that product and pack (never a
//   special). VERIFIED where that exact product was listed; where only a
//   sister flavour was listed, the price is kept as an estimate (not shown as
//   a shop price) but still used to keep the group price honest.
// - Group price: 5 to 15% under the shop price, and never below a special
//   running in the shops (SPECIAL_FLOORS from the 24 Nov fix).
import prisma from '../config/db.js';
import { SPECIAL_FLOORS } from './honest-prices-nov-2026.js';

export const FIX_NAME = 'drinks-regular-prices-2026-11-30';
const CHECKED = new Date('2026-11-30T12:00:00Z');
const r2 = (n) => Math.round(n * 100) / 100;
const x = (perUnit, units) => r2(perUnit * units);

// [name, bottleFormat, { retail, note, verified = true, toFormat?, units? }]
const v = (retail, note, extra = {}) => ({ retail, note, verified: true, ...extra });
const est = (retail, note, extra = {}) => ({ retail, note, verified: false, ...extra });
const each = (names, fmt, info) => names.map((n) => [n, fmt, info]);

export const PRICES = [
  // Beer
  ['Castle Lager', 'Dumpy (330ml)', v(299.99, 'Shoprite and Checkers, Castle Lager 24 x 330ml R299.99')],
  ['Castle Lite', 'Dumpy (330ml)', v(334.99, 'Shoprite, Checkers and Pick n Pay, Castle Lite 24 x 330ml R334.99')],
  ['Castle Milk Stout', 'Dumpy (330ml)', v(334.99, 'Shoprite and Checkers, Castle Milk Stout 24 x 330ml R334.99')],
  ['Castle Milk Stout', 'Quart (750ml)', v(299.99, 'Shoprite, Castle Milk Stout 12 x 750ml R299.99')],
  ['Castle Double Malt', 'Can (500ml)', v(379.99, 'Checkers, Castle Double Malt 24 x 500ml cans R379.99')],
  ['Stella Artois', 'Dumpy (330ml)', v(349.99, 'Shoprite and Checkers, Stella Artois 24 x 330ml R349.99')],
  ['Stella Artois', 'Can (500ml)', v(369.99, 'Shoprite and Checkers, Stella Artois 24 x 410ml cans R369.99 (Stella cans are 410ml)', { toFormat: 'Can (410ml)' })],
  ['Hansa Pilsener', 'Dumpy (330ml)', v(299.99, 'Shoprite, Checkers and Pick n Pay, Hansa Pilsener 24 x 330ml R299.99')],
  ['Hansa Pilsener', 'Can (500ml)', v(359.99, 'Shoprite, Hansa Pilsener 24 x 500ml cans R359.99')],
  ['Amstel Lager', 'Dumpy (330ml)', v(349.99, 'Checkers, Amstel 24 x 330ml R349.99 (Shoprite R369.99)')],
  ['Windhoek Lager', 'Dumpy (330ml)', v(379.99, 'Shoprite and Checkers, Windhoek Lager 24 x 330ml R379.99')],
  ['Windhoek Lager', 'Can (500ml)', v(x(24.99, 24), 'Shoprite, Windhoek Lager 500ml can R24.99, x 24')],
  ['Heineken', 'Quart (650ml)', v(312.99, 'Shoprite and Checkers, Heineken 12 x 650ml R312.99')],
  ['Lion Lager', 'Quart (750ml)', v(244.99, 'Shoprite and Checkers, Lion Lager 12 x 750ml R244.99')],
  ['Lion Lager', 'Can (500ml)', v(314.99, 'Shoprite, Lion Lager 24 x 500ml cans R314.99')],
  ['Corona', 'Can (410ml)', v(x(119.99, 4), 'Shoprite, Corona Extra cans 6 x 410ml R119.99, x 4')],
  ['Budweiser', 'Dumpy (330ml)', v(x(74.99, 4), 'Pick n Pay, Budweiser 6 x 330ml R74.99, x 4')],
  ['Sol', 'Dumpy (330ml)', v(374.99, 'Shoprite and Checkers, Sol 24 x 330ml R374.99')],
  ['Sol', 'Can (500ml)', v(409.99, 'Shoprite, Sol 24 x 500ml cans R409.99')],
  ['Sol', 'Quart (640ml)', v(x(25.99, 12), 'Shoprite, Sol 660ml R25.99, x 12 (Sol quarts are 660ml)', { toFormat: 'Quart (660ml)' })],
  ['Flying Fish Lemon', 'Quart (660ml)', v(294.99, 'Shoprite and Checkers, Flying Fish Pressed Lemon 12 x 660ml R294.99')],
  ['Flying Fish Dry Apple', 'Quart (660ml)', est(294.99, 'priced like Flying Fish Lemon 12 x 660ml R294.99')],
  ['Flying Fish Dry Apple', 'Can (500ml)', est(389.99, 'priced like Flying Fish Lemon 24 x 500ml cans R389.99')],
  ['Flying Fish Dry Apple', 'Dumpy (330ml)', est(339.99, 'priced like Flying Fish Lemon 24 x 330ml R339.99')],

  // Cider and coolers
  ["Hunter's Dry", 'Dumpy (330ml)', v(399.99, "Shoprite and Checkers, Hunter's Dry 24 x 330ml R399.99")],
  ["Hunter's Dry", 'Can (440ml)', v(439.99, "Shoprite and Checkers, Hunter's Dry 24 x 440ml cans R439.99")],
  ["Hunter's Gold", 'Dumpy (330ml)', v(399.99, "Checkers, Hunter's Gold 24 x 330ml R399.99")],
  ["Hunter's Gold", 'Can (440ml)', v(439.99, "Shoprite and Checkers, Hunter's Gold 24 x 440ml cans R439.99")],
  ["Hunter's Gold", 'Quart (660ml)', v(x(29.99, 12), "Checkers, Hunter's Gold 660ml R29.99, x 12")],
  ['Strongbow Gold Apple', 'Dumpy (330ml)', v(409.99, 'Checkers, Strongbow Gold Apple 24 x 330ml R409.99')],
  ['Strongbow Red Berries', 'Dumpy (330ml)', est(409.99, 'priced like Strongbow Gold Apple 24 x 330ml R409.99')],
  ['Strongbow Red Berries', 'Can (500ml)', v(449.99, 'Checkers, Strongbow Red Berries 24 x 440ml cans R449.99 (Strongbow cans are 440ml)', { toFormat: 'Can (440ml)' })],
  ['Strongbow Gold Apple', 'Can (500ml)', est(449.99, 'Strongbow cans are 440ml; priced like Red Berries 24 x 440ml R449.99', { toFormat: 'Can (440ml)' })],
  ["Redd's Original", 'Dumpy (330ml)', v(254.99, "Pick n Pay, Redd's Original 24 x 330ml R254.99")],
  ["Redd's Dry", 'Dumpy (330ml)', est(254.99, "priced like Redd's Original 24 x 330ml R254.99")],
  ["Redd's Berry", 'Dumpy (330ml)', est(254.99, "priced like Redd's Original 24 x 330ml R254.99")],
  ["Redd's MXD Guarana", 'Can (500ml)', v(459.99, "Checkers, Redd's MXD Vodka & Guarana 24 x 440ml cans R459.99 (the cans are 440ml)", { toFormat: 'Can (440ml)' })],
  ["Redd's MXD Pine", 'Can (500ml)', v(459.99, "Checkers, Redd's MXD Vodka & Pine 24 x 440ml cans R459.99 (the cans are 440ml)", { toFormat: 'Can (440ml)' })],
  ['Savanna Dry', 'Can (500ml)', v(x(27.99, 24), 'Checkers, Savanna Dry 500ml can R27.99, x 24')],
  ['Savanna Angry Lemon', 'Dumpy (330ml)', v(459.99, 'Checkers, Savanna Angry Lemon 24 x 330ml R459.99')],
  ['Extreme Guarana', 'Can (500ml)', v(599.99, 'Shoprite and Checkers, Extreme Guarana 24 x 440ml cans R599.99 (the cans are 440ml)', { toFormat: 'Can (440ml)' })],
  ['Extreme Guarana', 'Dumpy (330ml)', v(454.99, 'Shoprite and Checkers, Extreme Guarana 24 x 275ml R454.99 (the bottles are 275ml)', { toFormat: 'Dumpy (275ml)' })],
  ...each(['Brutal Fruit Ruby Apple', 'Brutal Fruit Spritzer Ruby Apple'], 'Can (500ml)', v(464.99, 'Shoprite and Checkers, Brutal Fruit Ruby Apple Spritzer 24 x 500ml cans R464.99')),
  ...each(['Brutal Fruit Strawberry Rouge', 'Brutal Fruit Spritzer Strawberry Rouge'], 'Can (500ml)', v(464.99, 'Shoprite, Brutal Fruit Strawberry Rouge Spritzer 24 x 500ml cans R464.99')),
  ['Bernini Classic', 'Dumpy (275ml)', v(374.99, 'Checkers, Bernini Classic 24 x 275ml R374.99')],
  ['Bernini Blush', 'Dumpy (275ml)', v(374.99, 'Shoprite and Checkers, Bernini Blush 24 x 275ml R374.99')],
  ['Bernini Ruby Berry', 'Dumpy (275ml)', est(374.99, 'priced like Bernini Classic and Blush 24 x 275ml R374.99')],
  ['Bernini Classic', 'Can (500ml)', v(x(239.99, 2), 'Checkers, Bernini Classic 12 x 500ml cans R239.99, x 2')],
  ...each(['Bernini Blush', 'Bernini Ruby Berry'], 'Can (500ml)', est(x(239.99, 2), 'priced like Bernini Classic 12 x 500ml cans R239.99, x 2')),
  ['Belgravia Gin & Dry Lemon', 'Dumpy (275ml)', v(484.99, 'Shoprite, Belgravia Gin & Dry Lemon 24 x 275ml R484.99')],
  ['Belgravia Gin & Dark Cherry', 'Dumpy (275ml)', v(484.99, 'Pick n Pay, Belgravia Gin & Dark Cherry 24 x 275ml R484.99')],
  ['Breezer Blackberry', 'Dumpy (275ml)', v(449.99, 'Shoprite and Checkers, Breezer Blackberry 24 x 275ml R449.99')],
  ...each(['Breezer Blueberry', 'Breezer Watermelon'], 'Dumpy (275ml)', est(449.99, 'priced like Breezer Blackberry 24 x 275ml R449.99')),
  ['Breezer Blackberry', 'Can (440ml)', v(x(164.99, 4), 'Shoprite and Checkers, Breezer Blackberry 6 x 440ml cans R164.99, x 4')],
  ...each(['Breezer Blueberry', 'Breezer Watermelon'], 'Can (440ml)', est(x(164.99, 4), 'priced like Breezer Blackberry 6 x 440ml cans R164.99, x 4')),
  ...each(['Chillers Punch Caribbean Chaos', 'Chillers Punch Milano Spritz', 'Chillers Punch Peach & Mango', 'Chillers Punch Tequila Sunrise (Zero Alcohol)'], 'Can (440ml)',
    est(549.99, 'Checkers sells Chillers Punch 24 x 440ml at R549.99 (6-packs R154.99)')),
  ['Smirnoff Storm Citrus', 'Dumpy (250ml)', v(439.99, 'Checkers, Smirnoff Ice Storm 24 x 300ml R439.99 (the bottles are 300ml)', { toFormat: 'Dumpy (300ml)' })],
  ['Smirnoff Storm Pine Twist', 'Dumpy (250ml)', est(439.99, 'priced like Smirnoff Storm 24 x 300ml R439.99 (the bottles are 300ml)', { toFormat: 'Dumpy (300ml)' })],

  // Brandy
  ['Klipdrift Export', '750ml Bottle', v(2495.0, 'Shoprite, Klipdrift Export 12 x 750ml R2495.00 (R219.99 a bottle)')],
  ['Commando Brandy', '750ml Bottle', v(x(229.99, 12), 'Shoprite, Checkers and Pick n Pay, Commando 750ml R229.99, x 12')],
  ['Viceroy 5 Year Old', '750ml Bottle', v(x(224.99, 12), 'Shoprite, Viceroy 5 Year Old 750ml R224.99, x 12')],
  ['Wellington VO', '750ml Bottle', v(x(199.99, 12), 'Shoprite and Pick n Pay, Wellington VO 750ml R199.99, x 12')],

  // Gin
  ['Old Buck Gin', '750ml Bottle', v(2220.0, 'Shoprite, Old Buck Dry Gin 12 x 750ml R2220.00 (R184.99 a bottle)')],
  ['Gordons London Dry', '750ml Bottle', v(2220.0, "Shoprite, Gordon's London Dry Gin 12 x 750ml R2220.00 (R189.99 a bottle)")],
  ['Gordons Pink Berry', '750ml Bottle', v(x(194.99, 12), "Shoprite, Gordon's Pink Berry 750ml R194.99, x 12")],
  ...each(['Strettons London Dry', 'Strettons Wild Berry', 'Strettons Ruby Orange', 'Strettons Triple Berry'], '750ml Bottle', v(x(184.99, 12), "Shoprite, Stretton's gins 750ml R184.99 each, x 12")),
  ['Bombay Sapphire', '750ml Bottle', v(x(319.99, 12), 'Checkers, Bombay Sapphire 750ml R319.99, x 12')],
  ['Tanqueray London Dry Export', '750ml Bottle', v(x(329.99, 12), 'Shoprite and Checkers, Tanqueray London Dry 750ml R329.99, x 12')],
  ['Tanqueray Flor de Sevilla', '750ml Bottle', v(x(329.99, 12), 'Checkers, Tanqueray Flor de Sevilla 750ml R329.99 (regular), x 12')],
  ['Tanqueray No. TEN', '750ml Bottle', v(x(549.99, 12), 'Shoprite, Tanqueray No. 10 750ml R549.99, x 12')],
  ...each(['Inverroche Classic', 'Inverroche Verdant', 'Inverroche Amber'], '750ml Bottle', v(x(539.99, 12), 'Shoprite and Checkers, Inverroche gins 750ml R539.99 (regular), x 12')),
  ["Hendrick's Original", '750ml Bottle', v(x(499.99, 12), "Shoprite and Checkers, Hendrick's 750ml R499.99, x 12")],
  ['Cruxland Gin', '750ml Bottle', v(x(399.99, 12), 'Checkers, Cruxland Gin 750ml R399.99, x 12')],
  ['Musgrave Pink', '750ml Bottle', v(x(449.99, 12), 'Checkers, Musgrave Pink Gin 750ml R449.99, x 12')],

  // Vodka
  ['Smirnoff Red No. 21', '750ml Bottle', v(x(179.99, 12), 'Pick n Pay, Smirnoff 1818 750ml R179.99, x 12')],
  ['Smirnoff Infusions', '750ml Bottle', v(x(179.99, 12), 'Shoprite flyer: Smirnoff 1818 and Infusions 750ml R159.99, save R20 (regular R179.99), x 12')],
  ...each(['Russian Bear Standard', 'Russian Bear Flavours'], '750ml Bottle', v(x(174.99, 12), 'Checkers, Russian Bear 750ml R174.99, x 12')),
  ...each(['Absolut Original Blue', 'Absolut Lime', 'Absolut Watermelon'], '750ml Bottle', v(x(339.99, 12), 'Shoprite and Checkers, Absolut 750ml R339.99, x 12')),
  ['Absolut Citron', '750ml Bottle', est(x(339.99, 12), 'priced like the other Absolut flavours, 750ml R339.99, x 12')],
  ...each(['Ciroc Original Premium', 'Ciroc Pineapple'], '750ml Bottle', v(x(399.99, 12), 'Shoprite and Pick n Pay, Ciroc 750ml R399.99, x 12')),
  ...each(['Ciroc Apple', 'Ciroc Mango'], '750ml Bottle', est(x(399.99, 12), 'priced like Ciroc 750ml R399.99, x 12')),
  ['Belvedere Pure Vodka', '750ml Bottle', v(x(589.99, 12), 'Shoprite and Checkers, Belvedere 750ml R589.99, x 12')],
  ['Grey Goose Luxury', '750ml Bottle', v(x(599.99, 12), 'Checkers, Grey Goose 750ml R599.99, x 12')],

  // Whisky
  ['J&B Rare', '750ml Bottle', v(2995.0, 'Shoprite, J&B Rare 12 x 750ml R2995.00 (R259.99 a bottle)')],
  ['Johnnie Walker Red Label', '750ml Bottle', v(x(289.99, 12), 'Shoprite and Checkers, Johnnie Walker Red Label 750ml R289.99, x 12')],
  ['Johnnie Walker Black Label', '750ml Bottle', v(x(439.99, 12), 'Shoprite and Checkers, Johnnie Walker Black Label 750ml R439.99, x 12')],
  ['Johnnie Walker Double Black', '750ml Bottle', v(x(549.99, 12), 'Pick n Pay, Johnnie Walker Double Black 750ml R549.99, x 12')],
  ['Johnnie Walker Gold Label Reserve', '750ml Bottle', v(x(779.99, 12), 'Shoprite, Johnnie Walker Gold Label Reserve 750ml R779.99, x 12')],
  ['Bells Extra Special', '750ml Bottle', v(x(259.99, 12), "Checkers and Pick n Pay, Bell's Extra Special 750ml R259.99, x 12")],
  ['Three Ships 5 Year Old', '750ml Bottle', v(x(269.99, 12), 'Shoprite, Three Ships 5 Year Old 750ml R269.99, x 12')],
  ['Jameson Original Irish', '750ml Bottle', v(x(399.99, 12), 'Shoprite and Checkers, Jameson 750ml R399.99, x 12')],
  ['Jameson Select Reserve', '750ml Bottle', v(x(599.99, 12), 'Shoprite, Jameson Select Reserve 750ml R599.99, x 12')],
  ["Jack Daniel's Old No.7", '750ml Bottle', v(x(359.99, 12), "Shoprite, Checkers and Pick n Pay, Jack Daniel's Old No. 7 750ml R359.99, x 12")],
  ["Jack Daniel's Tennessee Honey", '750ml Bottle', est(x(359.99, 12), "priced like Jack Daniel's Old No. 7 750ml R359.99 (same price on Shoprite's flyer), x 12")],
  ['Chivas Regal 12 Year Old', '750ml Bottle', v(x(419.99, 12), 'Checkers, Chivas Regal 12 750ml R419.99, x 12')],
  ['Glenfiddich 12 Year', '750ml Bottle', v(x(729.99, 12), 'Checkers, Glenfiddich 12 750ml R729.99, x 12')],
  ["Bain's Cape Mountain", '750ml Bottle', v(x(299.99, 12), "Checkers and Pick n Pay, Bain's Cape Mountain 750ml R299.99, x 12")],
  ['Scottish Leader Original', '750ml Bottle', v(x(309.99, 12), 'Shoprite and Checkers, Scottish Leader 750ml R309.99, x 12')],

  // Liqueurs
  ['Amarula Original Cream', '750ml Bottle', v(2100.0, 'Shoprite, Amarula Cream 12 x 750ml R2100.00 (R184.99 a bottle)')],
  ...each(['Amarula Ethiopian Coffee', 'Amarula Raspberry Chocolate Cream'], '750ml Bottle', v(x(184.99, 12), 'Shoprite, Amarula flavours 750ml R184.99, x 12')),
  ['Malibu Coconut Rum Liqueur', '750ml Bottle', v(x(199.99, 6), 'Shoprite sells Malibu in cases of 6 x 750ml; R199.99 a bottle, x 6', { units: 6 })],
  ['Kahlua Coffee Liqueur', '750ml Bottle', v(x(349.99, 12), 'Checkers, Kahlua 750ml R349.99, x 12')],
  ['Cape Velvet Cream', '750ml Bottle', v(x(179.99, 12), 'Shoprite, Cape Velvet 750ml R179.99, x 12')],
  ['Jagermeister Herbal Liqueur', '750ml Bottle', v(x(369.99, 12), 'Shoprite, Checkers and Pick n Pay, Jagermeister 750ml R369.99, x 12')],
  ['Wild Africa Cream Liqueur', '750ml Bottle', v(x(169.99, 12), 'Shoprite, Wild Africa Cream 750ml R169.99 (regular), x 12')],

  // Cognac and rum
  ['Hennessy VS', '750ml Bottle', v(x(599.99, 12), 'Shoprite and Checkers, Hennessy VS 750ml R599.99 (regular), x 12')],
  ['Martell VS', '750ml Bottle', v(x(579.99, 12), 'Shoprite and Checkers, Martell VS 750ml R579.99, x 12')],
  ['Remy Martin VSOP', '750ml Bottle', v(x(1049.99, 12), 'Shoprite and Checkers, Remy Martin VSOP 750ml R1049.99, x 12')],
  ['Courvoisier VS', '750ml Bottle', v(x(599.99, 12), 'Shoprite, Courvoisier VS 750ml R599.99, x 12')],
  ['Courvoisier VSOP', '750ml Bottle', v(x(949.99, 12), 'Checkers, Courvoisier VSOP 750ml R949.99, x 12')],
  ['Bisquit & Dubouche VS', '750ml Bottle', v(x(595.0, 12), 'Shoprite, Bisquit & Dubouche VS 750ml R595.00 (regular), x 12')],
  ['Honor VS', '750ml Bottle', v(x(599.99, 12), 'Checkers, Honor VS 750ml R599.99, x 12')],
  ['Captain Morgan Spiced Gold', '750ml Bottle', v(x(199.99, 12), 'Shoprite and Checkers, Captain Morgan Spiced Gold 750ml R199.99, x 12')],

  // Tequila
  ...each(['Jose Cuervo Especial Silver', 'Jose Cuervo Especial Reposado'], '750ml Bottle', v(x(329.99, 12), 'Shoprite and Checkers, Jose Cuervo Especial 750ml R329.99, x 12')),
  ['Patron Silver Luxury', '750ml Bottle', v(x(799.99, 12), 'Checkers, Patron Silver 750ml R799.99 (regular), x 12')],
  ['Don Julio Blanco', '750ml Bottle', v(x(849.99, 12), 'Checkers, Don Julio Blanco 750ml R849.99, x 12')],
  ['Don Julio Reposado', '750ml Bottle', v(x(999.99, 12), 'Shoprite, Don Julio Reposado 750ml R999.99, x 12')],
  ['Casamigos Blanco', '750ml Bottle', v(x(599.99, 12), 'Checkers, Casamigos Blanco 750ml R599.99, x 12')],
  ['Casamigos Reposado', '750ml Bottle', v(x(749.99, 12), 'Checkers, Casamigos Reposado 750ml R749.99, x 12')],

  // Wine and bubbly
  ['Moet & Chandon Imperial Brut', '750ml Bottle', v(x(749.99, 6), 'Shoprite and Checkers, Moet & Chandon Brut Imperial 750ml R749.99, x 6')],
  ['JC Le Roux La Fleurette', '750ml Bottle', v(x(109.99, 6), 'Shoprite and Checkers, J.C. Le Roux La Fleurette 750ml R109.99, x 6')],
  ['JC Le Roux Le Domaine', '750ml Bottle', v(x(109.99, 6), 'Shoprite, J.C. Le Roux Le Domaine 750ml R109.99, x 6')],
  ...each(['4th Street Sweet Red', '4th Street Sweet Rosé', '4th Street Sweet White'], '5 Litre Box', v(x(189.99, 4), 'Shoprite, 4th Street 5L R189.99 (all variants), x 4')),
  ['4th Street Sweet Red', '750ml Bottle', v(x(54.99, 6), 'Checkers, 4th Street Natural Sweet Red 750ml R54.99, x 6')],
  ['4th Street Sweet White', '750ml Bottle', est(x(54.99, 6), 'priced like 4th Street Sweet Red 750ml R54.99, x 6')],
  ['Drostdy-Hof Adelpracht Sweet', '750ml Bottle', v(x(64.99, 6), 'Checkers, Drostdy-Hof Adelpracht 750ml R64.99, x 6')],
  ['Drostdy-Hof Adelpracht Sweet', '3 Litre Box', v(x(169.99, 4), 'Shoprite and Checkers, Drostdy-Hof Adelpracht 3L R169.99, x 4')],
  ['Robertson Winery Smooth Red', '3 Litre Box', v(x(154.99, 4), 'Shoprite, Robertson Winery Smooth Dry Red 3L R154.99, x 4')],
  ['Nederburg Baronne', '750ml Bottle', v(x(99.99, 6), 'Shoprite and Checkers, Nederburg Baronne 750ml R99.99, x 6')],
];

// Group price 5-15% under the shop price, kept where it already sits there.
export function groupPrice(retail, current) {
  const low = r2(retail * 0.85);
  const high = Math.floor(retail * 0.95 * 100) / 100;
  if (current == null) return r2(retail * 0.9);
  return Math.min(high, Math.max(low, current));
}

export async function setDrinksRegularPrices() {
  if (await prisma.dataFix.findUnique({ where: { name: FIX_NAME } })) return { skipped: true };
  const log = { priced: 0, resized: 0, cases: 0, floored: 0, missing: [] };

  for (const [name, fmt, { retail, note, verified, toFormat, units }] of PRICES) {
    const row = await prisma.sku.findFirst({ where: { name, bottleFormat: fmt, retiredAt: null } })
      ?? (toFormat ? await prisma.sku.findFirst({ where: { name, bottleFormat: toFormat, retiredAt: null } }) : null);
    if (!row) { log.missing.push(`${name} ${fmt}`); continue; }
    const data = {
      retailPriceZAR: retail,
      retailPriceSource: verified ? 'VERIFIED' : 'ESTIMATE',
      retailPriceNote: `30 Nov 2026 (regular price): ${note}`,
    };
    if (verified) data.retailPriceCheckedAt = CHECKED;
    if (toFormat && row.bottleFormat !== toFormat && !(await prisma.sku.findFirst({ where: { name, bottleFormat: toFormat } }))) {
      data.bottleFormat = toFormat;
      log.resized += 1;
    }
    let current = row.casePriceZAR == null ? null : Number(row.casePriceZAR);
    if (units && units !== row.unitsPerCase) {
      if (current != null) current = r2((current / row.unitsPerCase) * units);
      data.unitsPerCase = units;
      log.cases += 1;
    }
    data.casePriceZAR = groupPrice(retail, current);
    await prisma.sku.update({ where: { id: row.id }, data });
    log.priced += 1;
  }

  // Never below a special running in the shops: the special is what anyone
  // could pay. Where the special leaves no room under the shop price, the
  // shop price is no longer shown (so no saving is claimed).
  for (const [name, fmt, perUnit, where] of SPECIAL_FLOORS) {
    const rows = await prisma.sku.findMany({ where: { name, bottleFormat: fmt, retiredAt: null, casePriceZAR: { not: null } } });
    for (const row of rows) {
      const floor = r2(perUnit * row.unitsPerCase);
      if (Number(row.casePriceZAR) >= floor) continue;
      const data = { casePriceZAR: floor };
      const retail = row.retailPriceSource === 'VERIFIED' && row.retailPriceZAR != null ? Number(row.retailPriceZAR) : null;
      if (retail != null && floor > Math.floor(retail * 0.95 * 100) / 100) {
        data.retailPriceSource = 'ESTIMATE';
        data.retailPriceNote = `Not shown as a shop price: a special (${where}) leaves no room under it. ${row.retailPriceNote ?? ''}`.slice(0, 500);
      }
      await prisma.sku.update({ where: { id: row.id }, data });
      log.floored += 1;
    }
  }

  await prisma.dataFix.create({ data: { name: FIX_NAME } });
  console.log(`Drinks regular prices: ${log.priced} priced, ${log.resized} resized, ${log.cases} case size(s) fixed, ${log.floored} raised to a running special.${log.missing.length ? ` Not found: ${log.missing.join('; ')}.` : ''}`);
  return { ...log, skipped: false };
}
