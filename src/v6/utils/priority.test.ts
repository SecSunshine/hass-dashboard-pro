import { afterEach, expect, it, vi } from 'vitest';
import type { StrategyConfig } from '../../types';
import { pendingStatus, restorePending, retryPending, saveCustomAiCard, saveHdpSettings, saveLayout } from './persistence';
import { deviceList, tileSlot } from './legacy-slots';

afterEach(() => vi.unstubAllGlobals());

function fixture() {
  const storage = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => storage.get(k) ?? null,
    setItem: (k: string, v: string) => storage.set(k, v),
    removeItem: (k: string) => storage.delete(k),
  });
  vi.stubGlobal('window', { location: { pathname: '/panel/home' } });
  const hass = { user: { id: 'a', name: 'User', is_admin: false }, states: {}, entities: {}, devices: {}, areas: {}, floors: {}, callWS: vi.fn() };
  const config: StrategyConfig = { type:'custom:hass-dashboard-pro-v6', hdp_config: {
    cards:{slots:{'home.welcome':{order:3}, 'entity.light.one':{order:5}}},
  }};
  return { hass, config };
}

it('isolates queued edits by user and dashboard, rechecks permissions and merges on retry', async () => {
  const {hass,config} = fixture();
  hass.callWS.mockRejectedValue(Error('offline'));
  await saveHdpSettings(hass,config,{entityEdits:{'light.one':{enabled:false}}});
  await saveCustomAiCard(hass,config,{slotId:'home.custom.extra',title:'Extra',yaml:'new',spanMode:'auto'});
  hass.user.id = 'b';
  expect(pendingStatus(hass)).toBe('');
  expect(restorePending(hass,config)).toBe(config);
  hass.user.id = 'a';
  window.location.pathname = '/other/home';
  expect(pendingStatus(hass)).toBe('');
  window.location.pathname = '/panel/devices';
  expect(restorePending(hass,config).hdp_config?.cards?.slots).toMatchObject({
    'entity.light.one':{order:5,enabled:false}, 'home.custom.extra':{yaml:'new'},
  });
  hass.callWS.mockReset().mockResolvedValueOnce({strategy:{...config,hdp_config:{permissions:{restrict_settings:true}}}});
  expect(await retryPending(hass,config)).toBe(false);
  expect(hass.callWS).toHaveBeenCalledTimes(1);
  expect(pendingStatus(hass)).toBeTruthy();
  const remote = structuredClone(config);
  remote.hdp_config!.cards!.slots!['entity.light.one'].order = 15;
  hass.callWS.mockResolvedValueOnce({strategy:remote,title:'External'}).mockResolvedValueOnce(null);
  expect(await retryPending(hass,config)).toBe(true);
  expect(hass.callWS.mock.calls[2][0]).toMatchObject({type:'lovelace/config/save',url_path:'panel',
    config:{title:'External',strategy:{hdp_config:{cards:{slots:{
      'entity.light.one':{order:15,enabled:false}, 'home.custom.extra':{yaml:'new'},
    }}}}}});
  expect(pendingStatus(hass)).toBe('');
});

it('keeps desktop, tablet and room positions independent while preserving slot metadata', async () => {
  const {hass,config} = fixture();
  const rect = {x:40,y:0,width:520,height:230};
  const edit = {view:'home',mode:'freeform',breakpoint:'desktop',width:1000,positions:{'home.welcome':rect}} as const;
  await saveLayout(hass,config,edit);
  await saveLayout(hass,config,{...edit,breakpoint:'tablet',width:700,positions:{'home.welcome':{...rect,x:20}}});
  const result = await saveLayout(hass,config,{...edit,view:'living',positions:{'area.living.domain.light':rect,'home.welcome':{...rect,x:88}}});
  expect(result.nextConfig.hdp_config?.cards).toMatchObject({
    layout:{canvas_width:1000,tablet_canvas_width:700,views:{living:{canvas_width:1000}}},
    slots:{'home.welcome':{order:3,freeform:{desktop:rect,tablet:{...rect,x:20}}},
           'area.living.domain.light':{freeform:{desktop:rect}}},
  });
  expect(config.hdp_config?.cards?.layout).toBeUndefined();
});

it('orders entity metadata inside each domain and supports hidden device groups', () => {
  const {config} = fixture();
  Object.assign(config.hdp_config!.cards!.slots!,{
    'device.domain.switch':{enabled:false}, 'entity.light.two':{order:-1}, 'entity.domain.fan':{order:3},
  });
  const tiles = ['light.one','fan.a','switch.a','light.two'].map(entity_id=>({entity_id,domain:entity_id.split('.')[0]}));
  expect(deviceList(config,tiles).map(item=>item.entity_id)).toEqual(['light.two','fan.a','light.one']);
  expect(tileSlot(config,tiles[1])?.order).toBe(3);
});
