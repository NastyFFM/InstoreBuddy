// Samsung model code (SM-xxxx, without the region letter) → marketing name, for every Galaxy S, Z (Flip/Fold) and A phone.
// Source: KHwang9883/MobileModels (github.com/KHwang9883/MobileModels, brands/samsung_global_en.md), pulled 2026-12.
// Region suffixes (B = global/EU, U = US, U1 = US unlocked, W = Canada, N = Korea, 0 = China, E = Asia …) are dropped by the lookup.
// ponytail: static snapshot - re-pull this list when Samsung launches new models.
const NAMES = {
  G970:'S10e', G973:'S10', G975:'S10+', G977:'S10', G770:'S10 Lite', G980:'S20',
  G981:'S20', G985:'S20+', G986:'S20+', G988:'S20 Ultra', G780:'S20 FE', G781:'S20 FE',
  G991:'S21', G996:'S21+', G998:'S21 Ultra', G990:'S21 FE', S901:'S22', S906:'S22+',
  S908:'S22 Ultra', S911:'S23', S916:'S23+', S918:'S23 Ultra', S711:'S23 FE', S921:'S24',
  S926:'S24+', S928:'S24 Ultra', S721:'S24 FE', S931:'S25', S936:'S25+', S938:'S25 Ultra',
  S937:'S25 Edge', S731:'S25 FE', S942:'S26', S947:'S26+', S948:'S26 Ultra', S741:'S26 FE',
  F916:'Z Fold2', F926:'Z Fold3', F936:'Z Fold4', F946:'Z Fold5', F956:'Z Fold6', F958:'Z Fold Special Edition',
  F966:'Z Fold7', F971:'Z Fold8', F976:'Z Fold8 Ultra', F700:'Z Flip', F707:'Z Flip', F711:'Z Flip3',
  F721:'Z Flip4', F731:'Z Flip5', F741:'Z Flip6', F766:'Z Flip7', F761:'Z Flip7 FE', F776:'Z Flip8',
  A015:'A01', S111:'A01', A013:'A01 Core', A022:'A02', A025:'A02s', S124:'A02s',
  A035:'A03', A032:'A03 Core', A037:'A03s', S134:'A03s', A045:'A04', A042:'A04e',
  A047:'A04s', A055:'A05', A057:'A05s', A065:'A06', A066:'A06', A075:'A07',
  A076:'A07', A077:'A07s', A085:'A08', A105:'A10', A102:'A10e', S102:'A10e',
  A107:'A10s', A115:'A11', S115:'A11', A125:'A12', S127:'A12', A127:'A12',
  A135:'A13', A137:'A13', A136:'A13', S136:'A13', A145:'A14', A146:'A14',
  S146:'A14', A155:'A15', A156:'A15', S156:'A15', A165:'A16', A166:'A16',
  S166:'A16', A175:'A17', A176:'A17', S176:'A17', A185:'A18', A260:'A2 Core',
  A205:'A20', S205:'A20', A202:'A20e', A207:'A20s', A215:'A21', S215:'A21',
  A217:'A21s', A225:'A22', A226:'A22s', A235:'A23', A236:'A23', A233:'A23',
  A245:'A24', A256:'A25', S256:'A25', A253:'A25', A266:'A26', S266:'A26',
  A276:'A27', S276:'A27', A305:'A30', A307:'A30s', A315:'A31', A325:'A32',
  A326:'A32', S326:'A32', A336:'A33', A346:'A34', A356:'A35', S356:'A35',
  A366:'A36', S366:'A36', A376:'A37', S376:'A37', A405:'A40', A415:'A41',
  A426:'A42', S426:'A42', A505:'A50', S506:'A50', A507:'A50s', A515:'A51',
  S515:'A51', A516:'A51', A525:'A52', A526:'A52', A528:'A52s', A536:'A53',
  S536:'A53', A546:'A54', S546:'A54', A556:'A55', A566:'A56', A576:'A57',
  A606:'A60', A705:'A70', A707:'A70s', A715:'A71', A716:'A71', A725:'A72',
  A736:'A73', A805:'A80', A908:'A90',
};
export const SAMSUNG_CODES = Object.fromEntries(Object.entries(NAMES).map(([k, v]) => [k, 'Galaxy ' + v]));
