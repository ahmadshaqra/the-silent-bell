import type { Input } from '../../engine/input';
import type { Ctx } from '../../engine/renderer';
import { findRoom } from '../maps';
import { createPlayer, drawPlayer, updatePlayer } from '../player';
import { Room } from '../room';
import { HUD_H, type Action } from '../types';

export function createPlay(input: Input<Action>) {
  const def = findRoom('meadow');
  const room = new Room(def);
  const player = createPlayer(def.spawn?.x ?? 0, def.spawn?.y ?? 0);
  return {
    player,
    update: () => updatePlayer(player, room, input),
    draw(ctx: Ctx) {
      ctx.save();
      ctx.translate(0, HUD_H);
      ctx.drawImage(room.background, 0, 0);
      drawPlayer(ctx, player);
      ctx.restore();
    },
  };
}
