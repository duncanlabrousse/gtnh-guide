// Quel bloc du jeu porte quelle texture. Chaque face est une pile « source:fichier » lue par scripts/textures.mjs,
// d'après les classes du jeu (getTexture, getIcon). « fichier*#rrggbb » teinte la couche, « d: » est un dessin de ce site.
// Le premier motif qui correspond au nom français du bloc gagne ; sinon on prend le modèle générique de l'objet.

const gt = (...n) => n.map((x) => `gt:${x}`).join('+');
const cas = (n) => `gt:MACHINE_CASING_${n}`;
/** Bloc plein ; `casing` : les hatches voisins prennent sa texture, comme en jeu. */
const plein = (cote, haut) => ({ cote, ...(haut && { haut, bas: haut }) });
const casing = (cote, haut) => ({ ...plein(cote, haut), casing: true });
const controleur = (base, face, haut) => ({ ...casing(base, haut), face: `${base}+${face}` });
/** Transparent : ne cache pas les faces voisines. */
const vitre = (cote) => ({ cote, ajoure: true });
const objetReduit = (forme, cote, autres) => ({ cote, forme, ajoure: true, ...autres });
/** Hatch ou bus : seule la face est peinte par-dessus le casing voisin. */
const hatch = (face) => ({ ...coque('HV'), sur: face });

const METAL = '*#d2dcff';
const coque = (t) => ({ cote: `gt:MACHINE_${t}_SIDE${METAL}`, haut: `gt:MACHINE_${t}_TOP${METAL}`, bas: `gt:MACHINE_${t}_BOTTOM${METAL}` });
const machine = (bm) => (nom) => { const c = coque(tier(nom)); return { ...c, face: `${c.cote}+bm:${bm}/OVERLAY_FRONT` }; };
const coqueAvec = (face) => (nom) => { const c = coque(tier(nom)); return { ...c, face: `${c.cote}+${face}` }; };
const tier = (nom) => {
  const mots = { Extreme: 'EV', High: 'HV', Medium: 'MV', Low: 'LV' };
  return /\b(ULV|LV|MV|HV|EV|IV|LuV|ZPM|UV)\b/.exec(nom)?.[1] ?? mots[/\b(Extreme|High|Medium|Low) Voltage/.exec(nom)?.[1]] ?? 'HV';
};

const arcane = 'ar:arcane_stone';
const piedestal = objetReduit('piedestal', 'ar:pedestal_side', { haut: 'ar:pedestal_top', bas: 'ar:pedestal_top' });
const bocal = objetReduit('bocal', 'd:bocal+ga:jar_remote_side', { haut: 'd:bocal+ga:jar_remote_top', bas: 'd:bocal+ga:jar_remote_top' });
const pc = { cote: 'gt:EM_PC', haut: 'gt:EM_PC_NONSIDE', bas: 'gt:EM_PC_NONSIDE' };
const reservoir = (nom) => { const c = coque(tier(nom)); return { cote: c.cote, haut: `${c.haut}+gt:OVERLAY_QTANK`, bas: c.bas, face: `${c.cote}+gt:OVERLAY_STANK` }; };
const ferme = (n) => plein(`d:brique+fo:farm/${n}`);
const boisDessine = 'd:planches';

export const motifs = [
  // GregTech : casings, coils, cadres.
  [/^Heat Proof Machine Casing/, casing('gt:MACHINE_HEATPROOFCASING')],
  [/^(Solid Steel Machine Casing|Casing de la machine servie|Mur plein)/, casing(cas('SOLID_STEEL'))],
  [/^Frost Proof Machine Casing/, casing(cas('FROST_PROOF'))],
  [/^Chemically Inert Machine Casing/, casing(cas('CHEMICALLY_INERT'))],
  [/^PTFE Pipe Casing/, casing(cas('PIPE_POLYTETRAFLUOROETHYLENE'))],
  [/^Clean Stainless Steel Machine Casing/, casing(cas('CLEAN_STAINLESSSTEEL'))],
  [/^Robust Tungstensteel Machine Casing/, casing(cas('ROBUST_TUNGSTENSTEEL'))],
  [/^Stable Titanium Machine Casing/, casing(cas('STABLE_TITANIUM'))],
  [/^Stainless Steel Turbine Casing/, casing(cas('TURBINE_STAINLESSSTEEL'))],
  [/^Assembly Line Casing/, casing(cas('ASSEMBLER'))],
  [/^Assembler Machine Casing/, casing(cas('ASSEMBLER'))],
  [/^Processor Machine Casing/, casing(cas('PROCESSOR'))],
  [/^Grate Machine Casing/, casing(cas('GRATE'))],
  [/^Filter Machine Casing/, plein(cas('VENT'))],
  [/^Tin Item Pipe Casing/, casing(cas('ITEM_PIPE_TIN'))],
  [/^LuV Machine Casing/, casing('gt:MACHINE_LuV_SIDE', 'gt:MACHINE_LuV_TOP')],
  [/^Magical Machine Casing/, casing(cas('MAGICAL'))],
  [/^Bronze Plated Bricks/, casing('gt:MACHINE_BRONZEPLATEDBRICKS')],
  [/^Plascrete/, casing('gt:BLOCK_PLASCRETE')],
  [/^Firebricks/, casing(cas('DENSEBRICKS'))],
  [/^Coke Oven Bricks/, casing('gt:COKE_OVEN_CASING')],
  [/^Stabilized Naquadah Water Plant Casing/, casing(cas('NAQUADAH_REINFORCED_WATER_PLANT'))],
  [/^Inert Neutralization Water Plant Casing/, casing(cas('EXTREME_CORROSION_RESISTANT'))],
  [/^Superconducting Coil/, plein('gt:MACHINE_COIL_SUPERCONDUCTOR')],
  [/^Kanthal Coil/, plein('gt:MACHINE_COIL_KANTHAL')],
  [/^TPV-Alloy Coil/, plein('gt:MACHINE_COIL_TUNGSTENSTEEL')],
  [/Coil Block/, plein('gt:MACHINE_COIL_CUPRONICKEL')],
  [/^Naquadah Alloy Frame Box/, vitre('mi:NONE/frameGt*#505050')],
  [/^Stainless Steel Frame Box/, vitre('mi:NONE/frameGt*#c8c8dc')],
  [/Wood Frame Box/, vitre('mi:NONE/frameGt*#a5763f')],
  [/Frame Box/, vitre('mi:NONE/frameGt*#a0a0a0')],
  [/^(Chemical Grade Glass)/, vitre('bw:BoronSilicateGlassBlock')],
  [/^Verre (EV|de tier EV)/, vitre('bw:TitaniumReinforcedBoronSilicateGlassBlock')],
  [/^Verre/, vitre('bw:BoronSilicateGlassBlock')],
  // GregTech : contrôleurs.
  [/^Electric Blast Furnace/, controleur('gt:MACHINE_HEATPROOFCASING', gt('OVERLAY_FRONT_ELECTRIC_BLAST_FURNACE'))],
  [/^Multi Smelter/, controleur('gt:MACHINE_HEATPROOFCASING', gt('OVERLAY_FRONT_MULTI_SMELTER'))],
  [/^Implosion Compressor/, controleur(cas('SOLID_STEEL'), gt('OVERLAY_FRONT_IMPLOSION_COMPRESSOR'))],
  [/^Vacuum Freezer/, controleur(cas('FROST_PROOF'), gt('OVERLAY_FRONT_VACUUM_FREEZER'))],
  [/^Large Chemical Reactor/, controleur(cas('CHEMICALLY_INERT'), gt('OVERLAY_FRONT_LARGE_CHEMICAL_REACTOR'))],
  [/^Chemical Plant/, controleur(cas('SOLID_STEEL'), 'pf:chemicalPlant')],
  [/^(Distillation Tower|Bacterial Vat)/, controleur(cas('CLEAN_STAINLESSSTEEL'), gt('OVERLAY_FRONT_DISTILLATION_TOWER'))],
  [/^Extreme Entity Crusher/, controleur(cas('SOLID_STEEL'), gt('OVERLAY_FRONT_DISTILLATION_TOWER'))],
  [/^Mega Apiary/, controleur('gt:MACHINE_BRONZEPLATEDBRICKS', gt('OVERLAY_FRONT_DISTILLATION_TOWER'))],
  [/^Digester/, controleur(cas('ROBUST_TUNGSTENSTEEL'), gt('OVERLAY_FRONT_OIL_CRACKER'))],
  [/^(Dissolution Tank|Oil Crack)/, controleur(cas('CLEAN_STAINLESSSTEEL'), gt('OVERLAY_FRONT_OIL_CRACKER'))],
  [/^Pyrolyse Oven/, controleur(cas('SOLID_STEEL'), gt('OVERLAY_FRONT_PYROLYSE_OVEN'))],
  [/^Fluid Drilling Rig/, controleur(cas('SOLID_STEEL'), gt('OVERLAY_FRONT_OIL_DRILL'))],
  [/^Contrôleur de l'Assembly Line/, controleur(cas('SOLID_STEEL'), gt('OVERLAY_FRONT_ASSEMBLY_LINE'))],
  [/^Bricked Blast Furnace/, { cote: cas('DENSEBRICKS'), face: cas('BRICKEDBLASTFURNACE_INACTIVE') }],
  [/^Coke Oven/, controleur('gt:COKE_OVEN_CASING', gt('COKE_OVEN_OVERLAY_INACTIVE'))],
  [/^Cleanroom/, controleur('gt:BLOCK_PLASCRETE', gt('OVERLAY_TOP_CLEANROOM'))],
  [/^Large Gas Turbine/, controleur(cas('TURBINE_STAINLESSSTEEL'), gt('LARGETURBINE_NEW5'))],
  [/^Fusion Control Computer/, controleur(cas('FUSION_GLASS'), gt('OVERLAY_FUSION1'))],
  [/^Alloy Blast Smelter/, controleur('pp:MACHINE_CASING_STABLE_ZIRCONIUM_CARBIDE', 'pf:alloyBlastSmelter')],
  [/^Blast Smelter Casing/, casing('pp:MACHINE_CASING_STABLE_ZIRCONIUM_CARBIDE')],
  [/^Blast Smelter Heat Containment/, plein('pp:MACHINE_CASING_FIREBOX_STABALLOY')],
  [/^Tree Growth Simulator/, controleur('pp:sterileCasing', 'pf:treeFarm')],
  [/^Sterile Farm Casing/, casing('pp:sterileCasing')],
  [/^Power Station Control Node/, controleur('gt:SUB_STATION_EXTERNAL_CASING', gt('OVERLAY_FRONT_DISASSEMBLER'))],
  [/^Sub-Station External/, casing('gt:SUB_STATION_EXTERNAL_CASING')],
  [/^Vanadium Redox/, plein('gt:CASING_REDOX_EV')],
  [/^pH Neutralization Purification/, controleur(cas('NAQUADAH_REINFORCED_WATER_PLANT'), gt('OVERLAY_FRONT_LARGE_CHEMICAL_REACTOR'))],
  [/^Lapotronic Supercapacitor/, { cote: 'kk:LSCBase_side', haut: 'kk:LSCBase_top', bas: 'kk:LSCBase_top', face: cas('FUSION_GLASS') }],
  [/^Lapotronic Super Capacitor Casing/, casing('kk:LSCBase_side', 'kk:LSCBase_top')],
  [/^Lapotron Capacitor/, plein('kk:LapotronicEnergyUnit7_side', 'kk:LapotronicEnergyUnit7_top')],
  [/^Neutron Activator/, controleur(cas('CLEAN_STAINLESSSTEEL'), 'ic:NeutronActivator_Off')],
  [/^Speeding Pipe/, plein('gg:speedingPipe_SIDE', 'gg:speedingPipe_TOP')],
  [/^Neutron Accelerator/, hatch('gt:OVERLAY_ENERGY_IN_MULTI_2A')],
  [/^Neutron Sensor/, hatch('ic:NeutronSensorFont')],
  // TecTech.
  [/^(High Power Casing|Power Converter)/, casing('gt:EM_POWER')],
  [/^Active Transformer/, controleur('gt:EM_POWER', gt('EM_CONTROLLER'))],
  [/^Computer Casing/, { ...pc, casing: true }],
  [/^Advanced Computer Casing/, { cote: 'gt:EM_PC_ADV', haut: 'gt:EM_PC_ADV_NONSIDE', bas: 'gt:EM_PC_ADV_NONSIDE' }],
  [/^Computer Heat Vent/, { cote: 'gt:EM_PC_VENT', haut: 'gt:EM_PC_VENT_NONSIDE', bas: 'gt:EM_PC_VENT_NONSIDE' }],
  [/^(Quantum Computer|Research Station)/, { ...pc, face: 'gt:EM_PC+gt:EM_COMPUTER' }],
  [/^Computer Rack/, { ...pc, face: 'gt:EM_PC+gt:EM_RACK' }],
  [/^Object Holder/, { ...pc, face: 'gt:EM_PC+gt:EM_HOLDER' }],
  [/^Optical (Reception|Transmission)/, { ...pc, face: 'gt:EM_PC+gt:OVERLAY_EM_D_SIDES+gt:EM_DATA_CONN' }],
  // Hatches et bus.
  [/^Laser Target/, hatch(gt('OVERLAY_ENERGY_IN_LASER'))],
  [/^Laser Source/, hatch(gt('OVERLAY_ENERGY_OUT_LASER'))],
  [/Dynamo Hatch/, hatch(gt('OVERLAY_ENERGY_OUT'))],
  [/Energy Hatch/, hatch(gt('OVERLAY_ENERGY_IN'))],
  [/^Data Access/, hatch(gt('OVERLAY_DATA_ACCESS'))],
  [/^(Quadruple Input Hatch)/, hatch(gt('OVERLAY_PIPE_IN', 'OVERLAY_INPUT_HATCH_2x2'))],
  [/^Essentia Output Hatch \(ME\)/, hatch('gg:essentiaOutputHatch_ME')],
  [/^Essentia (Input|Hatch)/, hatch('gg:essentiaHatch')],
  [/^ME Vending Uplink/, hatch('vm:vending_uplink_machine_overlay_inactive')],
  [/^pH Sensor/, hatch(gt('OVERLAY_ENERGYDETECTOR'))],
  // Machines simples.
  [/^Machine Hull/, (nom) => coque(tier(nom))],
  [/^Battery Buffer|Battery Buffer$/, coqueAvec(gt('OVERLAY_ENERGY_OUT_MULTI_BUFFER'))],
  [/Transformer$/, coqueAvec(gt('OVERLAY_ENERGY_OUT'))],
  [/^Sifting/, machine('sifter')], [/^Electrolyzer/, machine('electrolyzer')],
  [/Thermal Centrifuge$/, machine('thermal_centrifuge')], [/^Centrifuge/, machine('centrifuge')],
  [/^Macerator/, machine('macerator')], [/^Mixer/, machine('mixer')], [/^Wiremill/, machine('wiremill')],
  [/^Chemical Bath/, machine('chemical_bath')], [/^Autoclave/, machine('autoclave')], [/^Laser Engraver/, machine('laser_engraver')],
  [/^Canning/, machine('canner')], [/^Fluid Canner/, machine('fluid_canner')], [/^Fluid Solidifier/, machine('fluid_solidifier')],
  [/^Fluid Extractor/, machine('fluid_extractor')], [/^Fluid Heater/, machine('fluid_heater')], [/^Distillery/, machine('distillery')],
  [/^Extractor/, machine('extractor')], [/^Fermenter/, machine('fermenter')], [/^Bio Lab/, machine('microwave')],
  [/^Circuit Assembler/, machine('circuitassembler')], [/^Chemical Reactor/, machine('chemical_reactor')], [/^Assembl(er|ing)/, machine('assembler')],
  [/^Industrial Apiary/, coqueAvec(gt('OVERLAY_FRONT_INDUSTRIAL_APIARY'))],
  [/^Crop Manager/, coqueAvec('cr:tileEntities/gt4/OVERLAY_CROP')],
  [/^(Super|Quantum) Tank|^Petit tank/, reservoir],
  [/^Vacuum Chest/, coqueAvec(gt('OVERLAY_SCHEST'))],
  // Vending Machine, OpenComputers.
  [/^Vending Machine \(/, { cote: 'vm:vending_machine_casing', face: 'vm:vending_machine_casing+vm:vending_machine_overlay_0' }],
  [/^Vending Machine Casing/, casing('vm:vending_machine_casing')],
  [/^Computer Case/, { cote: 'oc:CaseSide', haut: 'oc:CaseTop', bas: 'oc:CaseTop', face: 'oc:CaseFront' }],
  [/^Screen/, { cote: 'oc:GenericTop', face: 'd:ecran' }],
  [/^Disk Drive/, { cote: 'oc:DiskDriveSide', haut: 'oc:GenericTop', bas: 'oc:GenericTop', face: 'oc:DiskDriveFront' }],
  [/^Adapter/, { cote: 'oc:AdapterSide', haut: 'oc:AdapterTop', bas: 'oc:GenericTop' }],
  // Forestry, cultures.
  [/^Farm Block/, ferme('plain')], [/^Farm Gearbox/, ferme('gears')], [/^Farm Hatch/, ferme('hatch')],
  [/^Farm Valve/, ferme('valve')], [/^Farm Control/, ferme('control')],
  [/^Alveary/, plein('fo:apiculture/alveary.plain')],
  [/^Modules d’Alveary/, plein('fo:apiculture/alveary.fan.off')],
  [/^Apiary/, plein('fo:apiary.2', 'fo:apiary.0')],
  [/^Bloc d’amélioration/, plein('fo:apiculture/alveary.stabiliser')],
  [/^Humus/, plein('fo:soil/humus')],
  [/^Crop Sticks (avec|plantés)/, objetReduit('culture', 'cr:cropSticks', { plante: 'cr:crops/argentia/4' })],
  [/^Crop Sticks/, objetReduit('batons', 'cr:cropSticks')],
  [/^Industrial Farm/, controleur('cr:industrialFarm/brickedAgriculturalCasing', gt('OVERLAY_FRONT_ASSEMBLY_LINE'))],
  [/^Bricked Agricultural/, casing('cr:industrialFarm/brickedAgriculturalCasing')],
  [/^Seed Bed/, { cote: 'cr:industrialFarm/sides/4', haut: 'cr:industrialFarm/seedBed', bas: 'cr:industrialFarm/sides/4' }],
  // Blood Magic, Botania (matières GregTech), Avaritia.
  [/^Blood Altar/, objetReduit('autel', 'bm2:BloodAltar_SideType1', { haut: 'bm2:BloodAltar_Top', bas: 'bm2:BloodAltar_Bottom' })],
  [/^Blood Rune/, plein('bm2:BlankRune')],
  [/^Large Bloodstone/, plein('bm2:LargeBloodStoneBrick')],
  [/^Bloody Thaumium/, plein('nc:blockBloodyThaumium')], [/^Bloody Void/, plein('nc:blockBloodyVoid')],
  [/^Livingrock/, plein('mi:CUSTOM/Livingrock/block1')],
  [/^Gaia Pylon/, objetReduit('pylone', 'mi:CUSTOM/GaiaSpirit/block1')],
  [/^Terrestrial Agglomeration/, objetReduit('plaque', 'd:plaque-terra')],
  [/^Lapis/, plein('mi:LAPIS/block1*#7878ff')],
  // Thaumcraft : addons libres, sinon dessins.
  [/^Pilier/, plein('ar:arcane_stone_bricks')],
  [/^Arcane Pedestal/, piedestal],
  [/^Warded Jar/, bocal],
  [/^Warded Glass/, vitre('d:verre-warded')],
  [/^Runic Matrix/, plein('ch:arcane/arcaneMatrix-v9')],
  [/^Infusion Provider/, plein('en:infusion.provider')],
  [/^Infusion Claw/, controleur(arcane, 'd:griffe')],
  [/^(Advanced )?Alchemical Furnace/, controleur('ar:arcane_stone_bricks', 'd:foyer')],
  [/^Arcane Alembic/, objetReduit('alambic', 'd:alambic')],
  [/^Essentia Buffer/, plein('d:tampon')],
  [/^Aura Node/, objetReduit('noeud', 'd:noeud')],
  [/^Stabilisateur/, objetReduit('bougie', 'd:cire')],
  [/^Magic Casing/, casing('gg:MagicCasing')],
  [/^Large Essentia Smeltery/, controleur('gg:MagicCasing', 'ic:LargeEssentiaSmeltery_Off')],
  [/^Essentia Filter/, plein('gg:essentiaFilterCasing')],
  [/^Essentia Diffusion/, plein('gg:essentiaCell/1')],
  // Witchery : aucune texture libre, donc dessins de ce site.
  [/^Witches Oven/, controleur('d:fonte', 'd:foyer')],
  [/^Fume Funnel/, objetReduit('cheminee', 'd:fonte')],
  [/^Altar/, { cote: 'd:autel-cote', haut: 'd:autel-haut', bas: 'd:pierre' }],
  // Blocs de base : dessins de ce site.
  [/^(Grass Block|Dirt ou Grass|Terre ou herbe)/, { cote: 'd:herbe-cote', haut: 'd:herbe', bas: 'd:terre' }],
  [/^(Terre labourée|Soil)/, { cote: 'd:terre', haut: 'd:labour', bas: 'd:terre' }],
  [/^(Sub-soil|Dirt)/, plein('d:terre')],
  [/^Soul Sand/, plein('d:sable-ames')],
  [/^Glowstone/, plein('d:pierre-lumineuse')],
  [/^Bûche/, plein('d:ecorce', 'd:cernes')],
  [/^Wood Planks/, plein(boisDessine)],
  [/^(Wood Slab|Dalle en bois)/, objetReduit('dalle', boisDessine)],
  [/^Stone Bricks/, plein('d:briques-pierre')],
  [/^(Eau|Source d’eau)/, objetReduit('eau', 'd:eau')],
  [/^(Fleur|Plantes et pousses)/, objetReduit('plante', 'cr:crops/allium/4')],
  [/^Wither Skeleton Skull/, objetReduit('crane', 'd:os-noir', { face: 'd:crane-noir' })],
  [/^Beacon$/, vitre('d:balise')],
  [/^(Bloc de socle)/, plein('mi:NONE/block1*#dcdcdc')],
  [/^Diamond Spikes/, objetReduit('piques', 'd:pique')],
  [/^Reinforced Door/, objetReduit('porte', 'd:porte')],
  [/^Powered Spawner/, vitre('d:cage')],
  [/^(Reactor Chamber|Nuclear Reactor)/, coqueAvec('bm:reactor_processing_unit/OVERLAY_FRONT')],
];

/** Modèle générique, quand le nom ne dit pas de quel bloc il s'agit. */
export const parObjet = {
  machine: machine('assembler'),
  'controleur-multibloc': controleur(cas('SOLID_STEEL'), gt('OVERLAY_FRONT_ASSEMBLY_LINE')),
  casing: casing(cas('SOLID_STEEL')),
  coil: plein('gt:MACHINE_COIL_CUPRONICKEL'),
  batterie: coqueAvec(gt('OVERLAY_ENERGY_OUT_MULTI_BUFFER')),
  transformateur: coqueAvec(gt('OVERLAY_ENERGY_OUT')),
  generateur: coqueAvec(gt('OVERLAY_ENERGY_OUT')),
  tank: reservoir,
  coffre: coqueAvec(gt('OVERLAY_SCHEST')),
  verre: vitre('bw:BoronSilicateGlassBlock'),
  cadre: vitre('mi:NONE/frameGt*#a0a0a0'),
  pierre: plein('d:pierre'),
  muffler: hatch(gt('OVERLAY_MUFFLER')),
  maintenance: hatch(gt('OVERLAY_MAINTENANCE')),
  'hatch-energie': hatch(gt('OVERLAY_ENERGY_IN')),
  'hatch-entree-fluide': hatch(gt('OVERLAY_PIPE_IN')),
  'hatch-sortie-fluide': hatch(gt('OVERLAY_PIPE_OUT')),
  'bus-entree': hatch(gt('OVERLAY_PIPE_IN')),
  'bus-sortie': hatch(gt('OVERLAY_PIPE_OUT')),
  'hatch-me-sortie': hatch(gt('OVERLAY_ME_HATCH')),
  'hatch-me-fluide': hatch(gt('OVERLAY_ME_FLUID_HATCH')),
  'hatch-me-entree': hatch(gt('OVERLAY_ME_INPUT_HATCH')),
  'hatch-me-craft': hatch(gt('OVERLAY_ME_CRAFTING_INPUT_BUFFER')),
};

/** Modèle d'un bloc, ou null si l'objet garde sa texture propre (tout AE2, les câbles, les tuyaux). */
export function modeleDe(nom, objet) {
  if (!(objet in parObjet)) return null;
  const m = motifs.find(([r]) => r.test(nom))?.[1] ?? parObjet[objet];
  return typeof m === 'function' ? m(nom) : m;
}
const CLES = ['cote', 'face', 'haut', 'bas', 'sur', 'plante'];
export const texturesDuModele = (m) => CLES.map((k) => m[k]).filter(Boolean).concat(m.sur ? [vignette(m)] : []);
/** La face montrée dans la légende et le plan. Un hatch y est posé sur du Solid Steel. */
export const vignette = (m) => (m.sur ? `gt:MACHINE_CASING_SOLID_STEEL+${m.sur}` : m.plante ?? m.face ?? m.cote);
