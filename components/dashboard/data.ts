export interface Node {
  label?: string;
  lat?: number;
  lng?: number;
  assets?: number;
  capex?: number;
  opex?: number;
  risk?: number;
  condition?: number;
  co2?: number;
  energy?: number;
  water?: number;
  vuln?: number;
  nle?: number;
  pml?: number;
  children?: Record<string, Node>;
}

export const DATA: { portfolio: Node } = {
  portfolio: {
    label: 'Christobal Portfolio',
    children: {
      Germany: {
        lat: 51.2, lng: 10.4, assets: 2840, capex: 142, opex: 68, risk: 3.2, condition: 72,
        co2: 4800, energy: 12400, water: 3200, vuln: 0.34, nle: 82000000, pml: 240000000,
        children: {
          'Steel Division': {
            lat: 51.4, lng: 7.0, assets: 1420, capex: 78, opex: 34, risk: 3.8, condition: 65,
            co2: 3200, energy: 8100, water: 1900, vuln: 0.38, nle: 82000000, pml: 240000000,
            children: {
              'Duisburg Plant': {
                lat: 51.43, lng: 6.77, assets: 680, capex: 42, opex: 18, risk: 4.1, condition: 58,
                co2: 1800, energy: 4200, water: 980, vuln: 0.42, nle: 65000000, pml: 180000000,
                children: {
                  'Blast Furnace #3':  { lat:51.44,lng:6.75,  assets:45, capex:12, opex:4.2, risk:4.8, condition:42, co2:620, energy:1400, water:320, vuln:0.48, nle:45000000, pml:120000000 },
                  'Hot Strip Mill':    { lat:51.43,lng:6.79,  assets:62, capex:8,  opex:3.1, risk:3.5, condition:68, co2:480, energy:1100, water:260, vuln:0.32, nle:28000000, pml:85000000 },
                  'Coke Oven Battery': { lat:51.45,lng:6.73,  assets:38, capex:14, opex:5.8, risk:4.9, condition:35, co2:520, energy:980,  water:210, vuln:0.51, nle:38000000, pml:95000000 },
                  'BOF Converter':     { lat:51.42,lng:6.78,  assets:28, capex:6,  opex:2.8, risk:3.2, condition:72, co2:180, energy:720,  water:190, vuln:0.28, nle:18000000, pml:55000000 },
                },
              },
              'Salzgitter Works': {
                lat: 52.15, lng: 10.33, assets: 520, capex: 24, opex: 11, risk: 3.4, condition: 70,
                co2: 1100, energy: 2800, water: 680, vuln: 0.35, nle: 42000000, pml: 130000000,
                children: {
                  'EAF Furnace':       { lat:52.16,lng:10.31, assets:34, capex:7, opex:2.5, risk:3.0, condition:75, co2:280, energy:720, water:160, vuln:0.28, nle:22000000, pml:68000000 },
                  'Continuous Caster': { lat:52.14,lng:10.35, assets:42, capex:5, opex:1.8, risk:2.8, condition:78, co2:190, energy:480, water:120, vuln:0.22, nle:15000000, pml:52000000 },
                  'Cold Rolling Mill': { lat:52.15,lng:10.37, assets:56, capex:9, opex:4.2, risk:3.9, condition:62, co2:380, energy:960, water:240, vuln:0.39, nle:32000000, pml:88000000 },
                },
              },
              'Bremen Mill': {
                lat: 53.08, lng: 8.81, assets: 220, capex: 12, opex: 5, risk: 3.6, condition: 67,
                co2: 300, energy: 1100, water: 240, vuln: 0.36, nle: 18000000, pml: 55000000,
                children: {
                  'Plate Mill':     { lat:53.09,lng:8.79, assets:30, capex:4, opex:1.6, risk:3.2, condition:70, co2:120, energy:380, water:90, vuln:0.30, nle:12000000, pml:38000000 },
                  'Annealing Line': { lat:53.07,lng:8.83, assets:22, capex:3, opex:1.2, risk:2.9, condition:74, co2:80,  energy:320, water:60, vuln:0.25, nle:8000000,  pml:28000000 },
                },
              },
            },
          },
          'Mining Division': {
            lat: 51.8, lng: 10.8, assets: 820, capex: 38, opex: 20, risk: 2.8, condition: 76,
            co2: 1000, energy: 2800, water: 800, vuln: 0.24, nle: 4800000, pml: 18000000,
            children: {
              'Erzberg Mine': {
                lat: 51.75, lng: 10.55, assets: 480, capex: 22, opex: 12, risk: 2.6, condition: 78,
                co2: 580, energy: 1600, water: 480, vuln: 0.22, nle: 3200000, pml: 12000000,
                children: {
                  'Primary Crusher': { lat:51.76,lng:10.53, assets:18, capex:6, opex:3.2, risk:3.1, condition:71, co2:160, energy:420, water:110, vuln:0.31, nle:2800000, pml:8500000 },
                  'Conveyor System': { lat:51.74,lng:10.57, assets:24, capex:4, opex:2.0, risk:2.2, condition:84, co2:80,  energy:280, water:60,  vuln:0.16, nle:1200000, pml:4500000 },
                  'Screening Plant': { lat:51.75,lng:10.59, assets:15, capex:3, opex:1.5, risk:2.4, condition:80, co2:120, energy:320, water:90,  vuln:0.20, nle:1800000, pml:6200000 },
                },
              },
              'Harz Quarry': {
                lat: 51.85, lng: 10.95, assets: 340, capex: 16, opex: 8, risk: 3.0, condition: 74,
                co2: 420, energy: 1200, water: 320, vuln: 0.27, nle: 4800000, pml: 15000000,
                children: {
                  'Drilling Rig A':   { lat:51.86,lng:10.93, assets:12, capex:5, opex:2.8, risk:3.4, condition:68, co2:180, energy:520, water:140, vuln:0.34, nle:3500000, pml:11000000 },
                  'Processing Plant': { lat:51.84,lng:10.97, assets:20, capex:4, opex:1.9, risk:2.6, condition:79, co2:140, energy:380, water:100, vuln:0.21, nle:2200000, pml:7800000 },
                },
              },
            },
          },
          'Energy Division': {
            lat: 51.3, lng: 12.5, assets: 600, capex: 26, opex: 14, risk: 2.5, condition: 80,
            co2: 600, energy: 1500, water: 500, vuln: 0.20, nle: 6500000, pml: 22000000,
            children: {
              'Ruhr CHP Plant': {
                lat: 51.48, lng: 7.22, assets: 360, capex: 16, opex: 8, risk: 2.3, condition: 82,
                co2: 380, energy: 900, water: 320, vuln: 0.18, nle: 5200000, pml: 18000000,
                children: {
                  'Gas Turbine #1':     { lat:51.49,lng:7.20, assets:8, capex:5, opex:2.4, risk:2.0, condition:85, co2:120, energy:280, water:80, vuln:0.15, nle:4200000, pml:14000000 },
                  'Heat Recovery Unit': { lat:51.47,lng:7.24, assets:6, capex:3, opex:1.2, risk:1.8, condition:88, co2:60,  energy:140, water:50, vuln:0.12, nle:1800000, pml:6500000 },
                },
              },
              'Solar Farm Saxony': {
                lat: 51.05, lng: 13.05, assets: 240, capex: 10, opex: 6, risk: 2.8, condition: 77,
                co2: 220, energy: 600, water: 180, vuln: 0.23, nle: 2800000, pml: 9500000,
                children: {
                  'Inverter Array':    { lat:51.06,lng:13.03, assets:14, capex:3, opex:1.8, risk:2.5, condition:79, co2:40,  energy:180, water:30, vuln:0.21, nle:1500000, pml:5200000 },
                  'Panel Block North': { lat:51.04,lng:13.07, assets:18, capex:4, opex:2.2, risk:3.0, condition:74, co2:60,  energy:220, water:50, vuln:0.26, nle:2200000, pml:7500000 },
                },
              },
            },
          },
        },
      },
      France: {
        lat: 46.6, lng: 2.2, assets: 2100, capex: 108, opex: 52, risk: 2.9, condition: 74,
        co2: 3600, energy: 9800, water: 2600, vuln: 0.31, nle: 58000000, pml: 180000000,
        children: {
          'Steel Division': {
            lat: 47.0, lng: 3.5, assets: 1100, capex: 62, opex: 28, risk: 3.2, condition: 70,
            co2: 2200, energy: 5800, water: 1500, vuln: 0.36, nle: 58000000, pml: 180000000,
            children: {
              'Fos-sur-Mer Plant': {
                lat: 43.43, lng: 4.94, assets: 620, capex: 36, opex: 16, risk: 3.5, condition: 66,
                co2: 1400, energy: 3400, water: 900, vuln: 0.40, nle: 52000000, pml: 150000000,
                children: {
                  'Blast Furnace A': { lat:43.44,lng:4.92, assets:40, capex:11, opex:4.0, risk:4.2, condition:48, co2:520, energy:1100, water:280, vuln:0.46, nle:42000000, pml:110000000 },
                  'Sinter Plant':    { lat:43.42,lng:4.96, assets:32, capex:8,  opex:3.2, risk:3.8, condition:58, co2:380, energy:840,  water:200, vuln:0.38, nle:24000000, pml:72000000 },
                },
              },
              'Dunkirk Works': {
                lat: 51.03, lng: 2.38, assets: 480, capex: 26, opex: 12, risk: 2.9, condition: 74,
                co2: 800, energy: 2400, water: 600, vuln: 0.30, nle: 35000000, pml: 105000000,
                children: {
                  'Galvanizing Line': { lat:51.04,lng:2.36, assets:28, capex:6, opex:2.4, risk:2.6, condition:78, co2:180, energy:480, water:120, vuln:0.24, nle:18000000, pml:55000000 },
                  'Tinning Line':     { lat:51.02,lng:2.40, assets:22, capex:5, opex:2.0, risk:2.4, condition:80, co2:140, energy:380, water:90,  vuln:0.20, nle:12000000, pml:42000000 },
                },
              },
            },
          },
          'Automotive Div.': {
            lat: 45.76, lng: 4.84, assets: 600, capex: 28, opex: 14, risk: 2.4, condition: 79,
            co2: 800, energy: 2200, water: 600, vuln: 0.22, nle: 15000000, pml: 48000000,
            children: {
              'Lyon Parts Plant': {
                lat: 45.76, lng: 4.84, assets: 600, capex: 28, opex: 14, risk: 2.4, condition: 79,
                co2: 800, energy: 2200, water: 600, vuln: 0.22, nle: 15000000, pml: 48000000,
                children: {
                  'Stamping Press #2': { lat:45.77,lng:4.82, assets:16, capex:5, opex:2.0, risk:2.2, condition:82, co2:160, energy:420, water:100, vuln:0.18, nle:8500000, pml:28000000 },
                  'Paint Booth':       { lat:45.75,lng:4.86, assets:10, capex:4, opex:1.8, risk:2.8, condition:76, co2:200, energy:540, water:160, vuln:0.26, nle:6200000, pml:22000000 },
                },
              },
            },
          },
          'R&D Division': {
            lat: 49.22, lng: 6.17, assets: 400, capex: 18, opex: 10, risk: 2.2, condition: 82,
            co2: 600, energy: 1800, water: 500, vuln: 0.17, nle: 3200000, pml: 12000000,
            children: {
              'Maizières Lab': {
                lat: 49.22, lng: 6.17, assets: 400, capex: 18, opex: 10, risk: 2.2, condition: 82,
                co2: 600, energy: 1800, water: 500, vuln: 0.17, nle: 3200000, pml: 12000000,
                children: {
                  'Pilot Caster':    { lat:49.23,lng:6.15, assets:6, capex:3, opex:1.2, risk:1.9, condition:86, co2:80,  energy:220, water:60, vuln:0.14, nle:1800000, pml:6800000 },
                  'Testing Chamber': { lat:49.21,lng:6.19, assets:4, capex:2, opex:0.8, risk:1.6, condition:90, co2:40,  energy:120, water:30, vuln:0.10, nle:800000,  pml:3200000 },
                },
              },
            },
          },
        },
      },
      Brazil: {
        lat: -15.8, lng: -47.9, assets: 1800, capex: 92, opex: 44, risk: 3.5, condition: 68,
        co2: 4200, energy: 10800, water: 3800, vuln: 0.38, nle: 95000000, pml: 280000000,
        children: {
          'Mining Division': {
            lat: -20.1, lng: -44.0, assets: 1200, capex: 62, opex: 30, risk: 3.8, condition: 64,
            co2: 3000, energy: 7600, water: 2800, vuln: 0.40, nle: 8500000, pml: 32000000,
            children: {
              'Serra Azul Mine': {
                lat: -20.1, lng: -44.4, assets: 720, capex: 38, opex: 18, risk: 4.0, condition: 60,
                co2: 1800, energy: 4600, water: 1700, vuln: 0.44, nle: 6800000, pml: 24000000,
                children: {
                  'Haul Fleet':          { lat:-20.11,lng:-44.42, assets:48, capex:14, opex:6.2, risk:4.5, condition:52, co2:680, energy:1600, water:400, vuln:0.48, nle:5200000, pml:18000000 },
                  'Beneficiation Plant': { lat:-20.09,lng:-44.38, assets:36, capex:10, opex:4.8, risk:3.6, condition:66, co2:480, energy:1200, water:520, vuln:0.35, nle:3800000, pml:14000000 },
                },
              },
              'Tubarão Port': {
                lat: -20.28, lng: -40.29, assets: 480, capex: 24, opex: 12, risk: 3.4, condition: 70,
                co2: 1200, energy: 3000, water: 1100, vuln: 0.33, nle: 8500000, pml: 28000000,
                children: {
                  'Ship Loader':       { lat:-20.29,lng:-40.31, assets:14, capex:4, opex:1.8, risk:2.8, condition:76, co2:200, energy:520, water:140, vuln:0.26, nle:4500000, pml:16000000 },
                  'Stacker/Reclaimer': { lat:-20.27,lng:-40.27, assets:18, capex:6, opex:2.4, risk:3.2, condition:72, co2:280, energy:680, water:180, vuln:0.32, nle:6200000, pml:20000000 },
                },
              },
            },
          },
          'Steel Division': {
            lat: -20.3, lng: -40.3, assets: 600, capex: 30, opex: 14, risk: 3.0, condition: 74,
            co2: 1200, energy: 3200, water: 1000, vuln: 0.34, nle: 95000000, pml: 280000000,
            children: {
              'Tubarão Steel Mill': {
                lat: -20.3, lng: -40.3, assets: 600, capex: 30, opex: 14, risk: 3.0, condition: 74,
                co2: 1200, energy: 3200, water: 1000, vuln: 0.34, nle: 72000000, pml: 210000000,
                children: {
                  'Slab Caster': { lat:-20.31,lng:-40.32, assets:26, capex:7, opex:2.8, risk:2.8, condition:76, co2:340, energy:880, water:260, vuln:0.28, nle:35000000, pml:100000000 },
                  'Plate Mill':  { lat:-20.29,lng:-40.28, assets:30, capex:8, opex:3.4, risk:3.2, condition:72, co2:420, energy:1080,water:320, vuln:0.36, nle:48000000, pml:140000000 },
                },
              },
            },
          },
        },
      },
      USA: {
        lat: 39.8, lng: -77.0, assets: 1560, capex: 82, opex: 38, risk: 2.6, condition: 78,
        co2: 2800, energy: 7200, water: 2000, vuln: 0.26, nle: 42000000, pml: 150000000,
        children: {
          'Flat Products': {
            lat: 41.5, lng: -84.0, assets: 900, capex: 48, opex: 22, risk: 2.8, condition: 76,
            co2: 1600, energy: 4200, water: 1200, vuln: 0.29, nle: 42000000, pml: 130000000,
            children: {
              'Burns Harbor Mill': {
                lat: 41.63, lng: -87.13, assets: 520, capex: 28, opex: 13, risk: 3.0, condition: 74,
                co2: 960, energy: 2500, water: 720, vuln: 0.32, nle: 38000000, pml: 115000000,
                children: {
                  'Hot Dip Galvanize': { lat:41.64,lng:-87.15, assets:24, capex:6, opex:2.2, risk:2.5, condition:80, co2:180, energy:460, water:120, vuln:0.22, nle:16000000, pml:52000000 },
                  'Pickle Line':       { lat:41.62,lng:-87.11, assets:18, capex:4, opex:1.6, risk:2.2, condition:82, co2:120, energy:320, water:90,  vuln:0.18, nle:9500000,  pml:32000000 },
                },
              },
              'Cleveland Works': {
                lat: 41.48, lng: -81.68, assets: 380, capex: 20, opex: 9, risk: 2.5, condition: 79,
                co2: 640, energy: 1700, water: 480, vuln: 0.25, nle: 28000000, pml: 88000000,
                children: {
                  'Temper Mill':     { lat:41.49,lng:-81.70, assets:14, capex:3, opex:1.2, risk:2.0, condition:84, co2:100, energy:260, water:70,  vuln:0.16, nle:8500000,  pml:30000000 },
                  'Coating Line #4': { lat:41.47,lng:-81.66, assets:20, capex:5, opex:2.0, risk:2.8, condition:76, co2:160, energy:420, water:110, vuln:0.27, nle:18000000, pml:55000000 },
                },
              },
            },
          },
          'Long Products': {
            lat: 40.23, lng: -76.84, assets: 660, capex: 34, opex: 16, risk: 2.3, condition: 81,
            co2: 1200, energy: 3000, water: 800, vuln: 0.21, nle: 22000000, pml: 72000000,
            children: {
              'Steelton Bar Mill': {
                lat: 40.23, lng: -76.84, assets: 660, capex: 34, opex: 16, risk: 2.3, condition: 81,
                co2: 1200, energy: 3000, water: 800, vuln: 0.21, nle: 22000000, pml: 72000000,
                children: {
                  'Billet Caster':    { lat:40.24,lng:-76.86, assets:16, capex:5, opex:2.0, risk:2.0, condition:83, co2:240, energy:620, water:160, vuln:0.17, nle:12000000, pml:42000000 },
                  'Bar Rolling Mill': { lat:40.22,lng:-76.82, assets:22, capex:7, opex:3.0, risk:2.5, condition:79, co2:360, energy:900, water:240, vuln:0.24, nle:18000000, pml:58000000 },
                },
              },
            },
          },
        },
      },
    },
  },
};

export const LEVELS = ['Portfolio', 'Country', 'Division', 'Site', 'Tool / Process'];

export function getNode(path: string[]): Node | null {
  let node: Node = DATA.portfolio;
  for (const key of path) {
    if (node.children?.[key]) node = node.children[key];
    else return null;
  }
  return node;
}

export function flattenSites(node: Node, path: string[] = [], depth = 0): Array<[string[], Node]> {
  const results: Array<[string[], Node]> = [];
  if (depth > 0 && node.vuln !== undefined && node.nle !== undefined) {
    results.push([path, node]);
  }
  if (node.children) {
    for (const [key, child] of Object.entries(node.children)) {
      results.push(...flattenSites(child, [...path, key], depth + 1));
    }
  }
  return results;
}

export interface VulnRec {
  id: number;
  title: string;
  w: number[];
  total: number;
}

export const VULN_CATEGORIES = [
  { tier: 'Operational', name: 'Asset Safety Infra.', key: 'ASI' },
  { tier: 'Operational', name: 'Ops Maintenance',     key: 'OM' },
  { tier: 'Operational', name: 'Surveillance',        key: 'SV' },
  { tier: 'Operational', name: "SOP's",               key: 'SOP' },
  { tier: 'Management',  name: 'Emergency Prep.',     key: 'EP' },
  { tier: 'Management',  name: 'Mgmt Surveillance',   key: 'MS' },
  { tier: 'Management',  name: 'Mgmt Interest',       key: 'MI' },
  { tier: 'Management',  name: 'Risk Mgmt',           key: 'RM' },
  { tier: 'Management',  name: 'Mgmt of Change',      key: 'MC' },
  { tier: 'Management',  name: 'Security',            key: 'SC' },
  { tier: 'Management',  name: 'Maintenance',         key: 'MN' },
  { tier: 'Management',  name: 'Training',            key: 'TR' },
  { tier: 'Management',  name: 'Contractors',         key: 'CN' },
  { tier: 'Design',      name: 'Asset Ops Infra.',    key: 'AOI' },
  { tier: 'Design',      name: 'Engineering',         key: 'EN' },
  { tier: 'Design',      name: 'Closure',             key: 'CL' },
  { tier: 'Inherent',    name: 'Climate',             key: 'CLM' },
  { tier: 'Inherent',    name: 'ICOLD Ratings',       key: 'ICO' },
  { tier: 'Inherent',    name: 'AM Mining',           key: 'AMM' },
];

export const CAT_WEIGHTS = [4.65,6.08,3.81,7.16,5.97,6.04,6.43,8.0,7.02,3.77,5.03,4.37,5.62,4.86,6.18,4.89,3.56,2.13,4.44];

export const TIER_COLORS: Record<string, string> = {
  Operational: '#3b9eff',
  Management: '#f0a830',
  Design: '#9b59b6',
  Inherent: '#1abc9c',
};

export const VULN_NORMAL: VulnRec[] = [
  { id:1,  title:'Alarms',                w:[.3,.5,.1,.6,.7,.3,.2,.8,.4,.1,.2,.3,.4,.7,0,0,.1,.1,0], total:5.8 },
  { id:2,  title:'Auto Fire Protection',  w:[.2,.2,.1,.4,.2,.4,.2,.2,.4,.3,.3,.5,.5,.2,.3,.1,.4,0,.3], total:5.2 },
  { id:3,  title:'Emissions',             w:[.2,.5,.2,.4,.3,.8,.8,.8,.7,.1,.4,.2,.2,.1,.1,.7,.1,.2,.4], total:7.2 },
  { id:4,  title:'Construction',          w:[.4,.4,.4,.5,.4,.4,.3,.4,.7,.2,.4,.1,.5,.6,1,.5,.6,.5,0], total:8.3 },
  { id:5,  title:'Contingency Plans',     w:[.4,.6,.3,.5,.9,.6,.6,.9,.6,.4,.1,.1,.1,.5,.2,.3,.5,.4,.5], total:8.5 },
  { id:6,  title:'Cut-offs / Isolators',  w:[.5,1,.5,.7,.8,.5,.4,.8,.7,.2,.7,.4,.1,.5,.4,.1,0,0,.6], total:8.9 },
  { id:7,  title:'Detection',             w:[.4,.6,.4,.6,.5,.4,.4,.7,.5,.4,.7,.3,.5,.3,.4,.1,.3,.1,.7], total:8.3 },
  { id:8,  title:'Emergency Plans',       w:[.3,.3,.2,.6,1,.7,.5,.8,.7,.6,.3,.7,.5,.2,.2,.1,.4,.5,.3], total:8.9 },
  { id:9,  title:'Fire Proofing',         w:[.3,.5,.1,.6,.6,.3,.4,.4,.6,.1,.4,.2,.4,.5,.8,.4,.1,0,.7], total:7.4 },
  { id:10, title:'Fire Protection',       w:[.1,.3,.1,.5,.1,.3,.4,.4,.7,.1,.3,.4,.3,.5,.6,.4,.2,0,.7], total:6.4 },
  { id:11, title:'Hazard Analysis',       w:[.6,.6,.3,.5,.6,.5,.6,.9,.6,.3,.6,.6,.7,.4,.6,.7,.4,.3,0], total:9.8 },
  { id:12, title:'Hazard Identification', w:[.7,.7,.3,.6,.7,.7,.7,.8,.7,.3,.5,.7,.5,.5,.8,.7,.2,.4,.4], total:10.9 },
  { id:13, title:'Hot Work Permits',      w:[.3,.6,.2,.6,.1,.5,.3,.4,.3,.4,.3,.4,.3,.1,.2,.2,0,.3,.2], total:5.7 },
  { id:14, title:'Housekeeping',          w:[.4,.7,.4,.5,.6,.5,.5,.7,.4,.3,.2,.3,.5,.4,.1,.4,.1,0,.4], total:7.4 },
  { id:15, title:'Instrumentation',       w:[.1,.8,.4,.7,.5,.7,.5,.8,.8,.3,.8,.4,.6,.3,.7,.2,.4,0,.7], total:9.7 },
  { id:16, title:'Maintenance',           w:[.4,.9,.6,.8,.2,.4,.7,.8,.8,.1,1,.7,.7,.7,.8,.2,0,0,0], total:9.8 },
  { id:17, title:'Management Programs',   w:[.5,.4,.2,.8,.6,.6,.6,.7,.9,.4,.6,.8,.8,.5,.6,.7,.3,.3,.6], total:10.9 },
  { id:18, title:'Manual Fire Protection',w:[.1,.2,0,.5,.4,.3,.3,.5,.6,.3,.1,.1,.4,.3,.5,.1,.2,0,.3], total:5.2 },
  { id:19, title:'No Smoking',            w:[.1,0,.1,.5,.2,.2,.6,.5,0,0,0,.2,.2,0,0,0,0,0,0], total:2.6 },
  { id:21, title:'Passive Protection',    w:[.2,.3,.3,.5,.2,.5,.4,.6,.3,0,.3,.1,.4,.3,.5,.4,.2,0,.5], total:6.0 },
  { id:22, title:'Physical Protection',   w:[.3,.5,.4,.6,.4,.4,.6,.5,.4,.5,.6,.3,.4,.5,.5,.3,.4,0,.5], total:8.1 },
  { id:23, title:'Process Control',       w:[.6,.6,.4,.8,.7,.7,.7,.8,1,.5,.7,.8,.5,.5,.8,.7,.2,.2,.4], total:11.6 },
  { id:24, title:'Projects',              w:[.4,.6,.4,.7,.7,.6,.5,.9,.9,.3,.3,.6,.6,.5,.9,.6,.2,.4,.3], total:10.4 },
  { id:25, title:'Reliability / Data',    w:[.5,.4,.4,.7,.2,.6,.6,.7,.7,.1,.7,.6,.8,.5,.7,0,.6,0,.4], total:9.2 },
  { id:26, title:'Security',              w:[.2,0,.2,.5,.4,.7,.8,.6,.5,1,0,.2,.5,.7,.2,.6,.3,.2,.5], total:8.1 },
  { id:27, title:'Spare Parts',           w:[.5,.9,.2,.5,.6,.4,.5,.7,.4,.6,.8,.2,.5,.2,.6,.3,.2,0,0], total:8.1 },
  { id:28, title:'Sprinklers/Deluge/Foam',w:[.4,.4,.2,.4,.5,.2,.5,.7,.4,.4,.3,.2,.6,.3,.2,.2,.3,0,.3], total:6.5 },
  { id:29, title:'Water Supply',          w:[.2,.3,.1,.4,.4,.1,.4,.4,.3,.1,.2,.1,.2,.3,.5,.3,.7,0,.3], total:5.3 },
  { id:30, title:'Work Permit System',    w:[.3,.6,.5,.6,.1,.5,.3,.4,.4,.4,.4,.5,.4,.1,.2,.2,0,.3,.2], total:6.4 },
  { id:31, title:'Geotechnical',          w:[.6,.5,.5,.7,.6,.5,.6,.8,.6,0,0,.3,.5,.9,1,.7,.3,.5,.5], total:10.1 },
  { id:32, title:'Legislation',           w:[.1,0,.3,.4,.2,.6,1,.7,.5,.5,0,.1,.6,.2,.3,.8,.4,.6,.5], total:7.8 },
  { id:34, title:'JV Management',         w:[.5,.5,.2,.6,.5,.5,.5,.8,.8,.3,.6,.4,.6,.2,.6,.8,.5,.5,1], total:10.4 },
  { id:35, title:'Tailings Ops',          w:[.6,.5,.7,.7,.5,.7,.7,.6,.5,.3,.5,.4,.6,.4,.7,.8,.6,.3,.5], total:10.6 },
  { id:36, title:'Surface Ops',           w:[.8,.7,.6,.7,.8,.6,.7,.7,.6,.4,.5,.1,.3,.5,.8,.7,.5,0,0], total:10.0 },
  { id:37, title:'Underground Ops',       w:[.8,.8,.6,.8,.9,.6,.6,.7,.7,.5,.6,.2,.4,.5,.9,.7,.5,0,0], total:10.8 },
];

export const VULN_MINING: VulnRec[] = [
  { id:1,  title:'Alarms',                w:[.3,.5,.1,.6,.7,.8,.2,.8,.4,.1,.5,.3,.4,.7,0,0,.1,.1,0], total:6.6 },
  { id:2,  title:'Auto Fire Protection',  w:[.7,.2,.4,.4,.2,.4,.2,.2,.4,.3,.5,.5,.5,.2,.3,.1,.4,0,.3], total:6.2 },
  { id:3,  title:'Emissions',             w:[.2,.5,.2,.4,.3,.8,.8,.8,.7,.1,.4,.2,.2,.1,.1,.7,.1,.2,.4], total:7.2 },
  { id:4,  title:'Construction',          w:[.8,.4,.1,.5,.4,.5,.3,.4,.7,.2,.4,.1,.5,.6,1,.5,.6,.8,0], total:8.8 },
  { id:5,  title:'Contingency Plans',     w:[.4,.6,.1,.5,.9,1,.8,.9,.6,.4,.1,.1,.1,.5,.2,.3,.5,.6,.5], total:9.1 },
  { id:6,  title:'Cut-offs / Isolators',  w:[.9,1,.1,.7,.8,.5,.5,.8,.7,.2,.9,.4,.1,.5,.4,.1,0,0,.6], total:9.2 },
  { id:7,  title:'Detection',             w:[.4,.6,.7,.6,.5,.6,.4,.7,.5,.4,.7,.3,.5,.3,.4,.1,.3,.1,.7], total:8.8 },
  { id:8,  title:'Emergency Plans',       w:[.3,.3,.4,.9,1,.9,.8,.8,.7,.6,.3,.7,.5,.2,.2,.1,.4,.6,.3], total:10.0 },
  { id:9,  title:'Fire Proofing',         w:[.3,.5,.1,.6,.6,.3,.4,.4,.6,.1,.7,.2,.4,.5,.8,.4,.1,0,.7], total:7.7 },
  { id:10, title:'Fire Protection',       w:[.1,.3,.1,.5,.1,.3,.4,.4,.7,.1,.7,.4,.3,.5,.6,.4,.2,0,.7], total:6.8 },
  { id:11, title:'Hazard Analysis',       w:[.6,.6,.8,.7,.8,.9,.8,1,.8,.6,.8,.6,.8,.4,.9,.7,.5,.6,0], total:12.9 },
  { id:12, title:'Hazard Identification', w:[.7,.7,.5,.6,.7,.8,.9,1,.7,.4,.5,.7,.6,.5,.8,.7,.2,.6,.4], total:12.0 },
  { id:13, title:'Hot Work Permits',      w:[.8,1,.5,.7,.1,.5,.3,.7,.6,.4,.4,.8,.8,.1,.2,.2,0,.3,.2], total:8.6 },
  { id:14, title:'Housekeeping',          w:[.8,.9,.8,.5,.8,1,.7,.9,.6,.7,.8,.3,.5,.4,.1,.4,.1,0,.7], total:11.0 },
  { id:15, title:'Instrumentation',       w:[.1,.8,.7,.7,.5,.8,.5,.8,.8,.5,.8,.4,.6,.3,.7,.2,.4,0,.7], total:10.3 },
  { id:16, title:'Maintenance',           w:[.4,.9,.5,.8,.2,.6,.8,.8,.8,.1,1,.7,.8,.7,.8,.2,0,0,0], total:10.1 },
  { id:17, title:'Management Programs',   w:[.5,.4,.3,.8,.6,.8,1,.8,.9,.4,.6,.8,.8,.5,.6,.7,.3,.3,.6], total:11.7 },
  { id:18, title:'Manual Fire Protection',w:[.1,.2,0,.5,.4,.3,.3,.5,.6,.3,.5,.1,.4,.3,.5,.1,.2,0,.3], total:5.6 },
  { id:19, title:'No Smoking',            w:[.2,0,.2,.5,.2,.2,.6,.5,0,0,0,.2,.2,0,0,0,0,0,0], total:2.8 },
  { id:21, title:'Passive Protection',    w:[.4,.3,.3,.5,.2,.5,.4,.6,.3,0,.7,.1,.6,.3,.5,.4,.2,0,.5], total:6.8 },
  { id:22, title:'Physical Protection',   w:[.4,.8,.6,.7,.6,.8,.8,.9,.5,.9,.8,.3,.5,.6,.7,.7,.5,0,.5], total:11.6 },
  { id:23, title:'Process Control',       w:[.8,.6,.6,.8,.8,.9,.7,.9,1,.7,.7,.8,.7,.5,.8,.7,.2,.2,.4], total:12.8 },
  { id:24, title:'Projects',              w:[.4,.6,.6,.8,.7,.7,.7,1,.9,.4,.6,.6,.9,.5,.9,.6,.2,.4,.3], total:11.8 },
  { id:25, title:'Reliability / Data',    w:[.5,.4,.2,.7,.2,1,.7,.7,.7,.1,.8,.6,.8,.5,.7,0,.6,0,.4], total:9.6 },
  { id:26, title:'Security',              w:[.2,0,.2,.5,.4,.8,.8,.6,.5,1,0,.2,.6,.7,.2,.6,.3,.2,.5], total:8.3 },
  { id:27, title:'Spare Parts',           w:[.5,.9,.2,.5,.6,.4,.5,.7,.4,.6,1,.2,.8,.2,.6,.3,.2,0,0], total:8.6 },
  { id:28, title:'Sprinklers/Deluge/Foam',w:[.9,.4,.2,.4,.5,.2,.5,.7,.4,.4,.6,.2,.6,.3,.2,.2,.3,0,.3], total:7.3 },
  { id:29, title:'Water Supply',          w:[.6,.3,.1,.4,.4,.1,.4,.4,.3,.1,.6,.1,.2,.3,.5,.3,.7,0,.3], total:6.1 },
  { id:30, title:'Work Permit System',    w:[.8,1,.5,.7,.1,.5,.3,.7,.6,.4,.4,.8,.8,.1,.2,.2,0,.3,.2], total:8.6 },
  { id:31, title:'Geotechnical',          w:[.2,.3,.8,.7,.2,.7,.6,.8,.4,0,0,.3,.5,.9,1,.7,.3,.2,.5], total:9.1 },
  { id:32, title:'Legislation',           w:[.1,0,.6,.4,.2,.9,1,.7,.5,.5,0,.1,.6,.2,.3,.8,.4,.6,.5], total:8.4 },
  { id:34, title:'JV Management',         w:[.5,.5,.4,.7,.5,.6,.7,.8,.8,.7,.6,.4,.9,.2,.6,.8,.5,.5,1], total:11.7 },
  { id:35, title:'Tailings Ops',          w:[.6,.5,1,.9,.5,.8,.8,.7,.5,.5,.5,.4,.6,.4,.7,.8,.6,.4,.5], total:11.7 },
  { id:36, title:'Surface Ops',           w:[.8,.7,.7,.9,.8,.7,.8,.9,.6,.5,.5,.1,.3,.5,.8,.7,.5,0,0], total:10.8 },
  { id:37, title:'Underground Ops',       w:[.9,.8,.8,.9,.9,.7,.8,.9,.7,.5,.6,.2,.4,.5,.9,.7,.5,0,0], total:11.7 },
];

export function fmtUSD(v: number): string {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(1)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(0)}M`;
  if (v >= 1e3) return `$${(v / 1e3).toFixed(0)}K`;
  return `$${v}`;
}

export function calcHERA(vuln: number, nle: number, pml: number): number {
  if (!pml) return 0;
  return (200 * (vuln * 100 - 15) / 85 + 100 * nle / pml) / 15;
}

export function genInvestmentData(n: Node) {
  const b = n.capex || 50;
  return [
    { name: 'Replace',      value: Math.round(b * 0.35) },
    { name: 'Refurbish',    value: Math.round(b * 0.28) },
    { name: 'Monitor',      value: Math.round(b * 0.20) },
    { name: 'Defer',        value: Math.round(b * 0.12) },
    { name: 'Decommission', value: Math.round(b * 0.05) },
  ];
}

export function genRecommendations(n: Node) {
  const r = n.risk || 3;
  return [
    { name: 'Critical', count: Math.round(r * 4),  fill: '#e05545' },
    { name: 'High',     count: Math.round(r * 7),  fill: '#f0a830' },
    { name: 'Medium',   count: Math.round(r * 12), fill: '#3b9eff' },
    { name: 'Low',      count: Math.round(r * 18), fill: '#1abc9c' },
  ];
}

export function genSustainability(n: Node) {
  return [
    { metric: 'CO₂',        value: Math.round((1 - (n.co2    || 500) / 6000) * 100), full: 100 },
    { metric: 'Energy',     value: Math.round((1 - (n.energy || 1200) / 14000) * 100), full: 100 },
    { metric: 'Water',      value: Math.round((1 - (n.water  || 300) / 4000) * 100), full: 100 },
    { metric: 'Waste',      value: Math.round(55 + (n.condition || 70) * 0.4), full: 100 },
    { metric: 'Compliance', value: Math.round(60 + (n.condition || 70) * 0.35), full: 100 },
  ];
}

export function genConditionTrend(n: Node) {
  const c = n.condition || 70;
  return [
    { year: "'21", score: Math.min(100, c + 12) },
    { year: "'22", score: Math.min(100, c + 8) },
    { year: "'23", score: Math.min(100, c + 3) },
    { year: "'24", score: c },
    { year: "'25", score: Math.max(0, c - 2) },
    { year: "'26p", score: Math.max(0, c - 6) },
  ];
}
