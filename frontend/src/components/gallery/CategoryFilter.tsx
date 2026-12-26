import React from 'react';
import { Category } from '../../types';

interface CategoryFilterProps {
  categories: Category[];
  activeSlug: string;
  onSelect: (slug: string) => void;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  activeSlug,
  onSelect,
}) => {
  const items = [{ Id: 0, Name: 'Tất cả', Slug: 'all' }, ...categories];

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {items.map((cat) => {
        const isActive = activeSlug === cat.Slug;
        return (
          <button
            key={cat.Slug}
            type="button"
            onClick={() => onSelect(cat.Slug)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 ${
              isActive
                ? 'border border-violet-400 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-[#fbfaff] shadow-[0_0_20px_rgba(139,92,246,0.55)]'
                : 'cosmic-glass text-[#c3bfe6] hover:border-violet-400/60 hover:text-[#fbfaff]'
            }`}
          >
            {cat.Name}
          </button>
        );
      })}
    </div>
  );
};
