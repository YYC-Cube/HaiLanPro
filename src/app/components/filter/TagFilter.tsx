/**
 * P3 阶段 - 增强的标签筛选组件
 * 支持多标签筛选、智能搜索、标签组合
 */

import React, { useState, useMemo } from 'react';
import { Product } from '@/types';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { X, Search, Tag, Sparkles, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TagFilterProps {
  products: Product[];
  selectedTags: string[];
  onTagsChange: (tags: string[]) => void;
  className?: string;
}

export function TagFilter({ products, selectedTags, onTagsChange, className }: TagFilterProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllTags, setShowAllTags] = useState(false);

  // 从所有商品中提取所有唯一标签
  const allTags = useMemo(() => {
    const tagsSet = new Set<string>();
    products.forEach(product => {
      const tags = product.tags || (product.tag ? [product.tag] : []);
      tags.forEach(tag => tagsSet.add(tag));
    });
    return Array.from(tagsSet);
  }, [products]);

  // 统计每个标签的使用次数
  const tagCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    products.forEach(product => {
      const tags = product.tags || (product.tag ? [product.tag] : []);
      tags.forEach(tag => {
        counts[tag] = (counts[tag] || 0) + 1;
      });
    });
    return counts;
  }, [products]);

  // 按使用频率排序标签
  const sortedTags = useMemo(() => {
    return allTags.sort((a, b) => (tagCounts[b] || 0) - (tagCounts[a] || 0));
  }, [allTags, tagCounts]);

  // 搜索过滤
  const filteredTags = useMemo(() => {
    if (!searchQuery) return sortedTags;
    const query = searchQuery.toLowerCase();
    return sortedTags.filter(tag => tag.toLowerCase().includes(query));
  }, [sortedTags, searchQuery]);

  // 显示的标签（限制数量）
  const displayedTags = showAllTags ? filteredTags : filteredTags.slice(0, 12);

  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      onTagsChange(selectedTags.filter(t => t !== tag));
    } else {
      onTagsChange([...selectedTags, tag]);
    }
  };

  const handleClearAll = () => {
    onTagsChange([]);
  };

  // 热门标签（显示前6个）
  const popularTags = sortedTags.slice(0, 6);

  return (
    <div className={className}>
      {/* 搜索框 */}
      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <Input
            type="text"
            placeholder="搜索标签..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 h-10 bg-white border-neutral-200 focus:border-[#1A365D] focus:ring-[#1A365D]/20"
          />
        </div>
      </div>

      {/* 已选标签 */}
      {selectedTags.length > 0 && (
        <div className="mb-4 p-3 bg-blue-50 rounded-xl border border-blue-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-blue-900 uppercase tracking-wider">
              已选择 {selectedTags.length} 个标签
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearAll}
              className="h-auto py-1 px-2 text-xs text-blue-700 hover:text-blue-900 hover:bg-blue-100"
            >
              清除全部
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <AnimatePresence>
              {selectedTags.map(tag => (
                <motion.div
                  key={tag}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.2 }}
                >
                  <Badge
                    className="bg-[#1A365D] text-white border-0 pl-3 pr-2 py-1.5 gap-1.5 cursor-pointer hover:bg-[#1A365D]/90"
                    onClick={() => handleTagToggle(tag)}
                  >
                    #{tag}
                    <X className="w-3 h-3" />
                  </Badge>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* 热门标签快速选择 */}
      {!searchQuery && selectedTags.length === 0 && (
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-xs font-bold text-neutral-600 uppercase tracking-wider">
              热门标签
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {popularTags.map(tag => (
              <Badge
                key={tag}
                variant="secondary"
                className="bg-gradient-to-r from-amber-50 to-orange-50 text-amber-900 border-amber-200 hover:border-amber-300 cursor-pointer transition-all hover:shadow-md px-3 py-1.5"
                onClick={() => handleTagToggle(tag)}
              >
                #{tag}
                <span className="ml-1.5 text-xs opacity-60">({tagCounts[tag]})</span>
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* 所有标签 */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Tag className="w-3.5 h-3.5 text-[#1A365D]" />
          <span className="text-xs font-bold text-neutral-600 uppercase tracking-wider">
            所有标签 ({filteredTags.length})
          </span>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <AnimatePresence>
            {displayedTags.map(tag => {
              const isSelected = selectedTags.includes(tag);
              return (
                <motion.div
                  key={tag}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <Badge
                    variant={isSelected ? "default" : "secondary"}
                    className={`cursor-pointer transition-all hover:shadow-md px-3 py-1.5 ${
                      isSelected
                        ? 'bg-[#1A365D] text-white border-[#1A365D] hover:bg-[#1A365D]/90'
                        : 'bg-white text-neutral-700 border-neutral-200 hover:border-[#1A365D] hover:text-[#1A365D]'
                    }`}
                    onClick={() => handleTagToggle(tag)}
                  >
                    #{tag}
                    <span className="ml-1.5 text-xs opacity-60">({tagCounts[tag]})</span>
                  </Badge>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* 显示更多按钮 */}
        {filteredTags.length > 12 && (
          <div className="mt-4 flex justify-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAllTags(!showAllTags)}
              className="text-[#1A365D] border-[#1A365D]/20 hover:bg-[#1A365D]/5"
            >
              {showAllTags ? '收起' : `显示全部 ${filteredTags.length} 个标签`}
            </Button>
          </div>
        )}
      </div>

      {/* 无结果提示 */}
      {searchQuery && filteredTags.length === 0 && (
        <div className="text-center py-8">
          <Filter className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
          <p className="text-neutral-500 text-sm">未找到匹配的标签</p>
          <p className="text-neutral-400 text-xs mt-1">尝试使用其他关键词</p>
        </div>
      )}

      {/* 筛选统计 */}
      {selectedTags.length > 0 && (
        <div className="mt-4 pt-4 border-t border-neutral-100">
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span>
              匹配 <span className="font-bold text-[#1A365D]">
                {products.filter(p => {
                  const productTags = p.tags || (p.tag ? [p.tag] : []);
                  return selectedTags.every(tag => productTags.includes(tag));
                }).length}
              </span> 个商品
            </span>
            <span className="text-neutral-400">
              多标签交集筛选
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
