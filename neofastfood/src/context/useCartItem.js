import { useCart } from './useCart';
import { buildCartLine } from '../utils/cartLine';

/**
 * How many times an item is in the cart, all variants together
 * (alone, menu with any side / drink), plus quick actions:
 *   add()    – one more, with the default options for `mode`
 *   remove() – one less, on the most recently added variant
 */
export function useCartItem(item, mode, menuOptions) {
  const { lines, addLine, updateQuantity } = useCart();
  const itemLines = lines.filter((line) => line.itemId === item.id);
  const quantity = itemLines.reduce((sum, line) => sum + line.quantity, 0);

  const add = () => addLine(buildCartLine({
      item, 
      mode, 
      side: menuOptions?.sides?.[0] ?? null, 
      drink: menuOptions?.drinks?.[0] ?? null,
      quantity: 1,
    }),
  );
  const remove = () => {
    const lastLine = itemLines[itemLines.length - 1]; // lines are kept in order of last addition
    if (lastLine) updateQuantity(lastLine.key, -1);
  };

  return { quantity, add, remove };
}
