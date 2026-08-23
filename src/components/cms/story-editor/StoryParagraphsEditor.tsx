'use client';

import React from 'react';
import { Plus, Trash2, Image as ImageIcon, Crop, Upload } from 'lucide-react';

interface InlineImageItem {
  id: string;
  imageUrl: string;
  caption: string;
  paragraphIndex: number;
}

interface StoryParagraphsEditorProps {
  paragraphs: string[];
  setParagraphs: React.Dispatch<React.SetStateAction<string[]>>;
  inlineImages: InlineImageItem[];
  setInlineImages: React.Dispatch<React.SetStateAction<InlineImageItem[]>>;
  onOpenCropperForInline: (item: InlineImageItem) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>, onSuccess: (url: string) => void) => void;
}

export default function StoryParagraphsEditor({
  paragraphs,
  setParagraphs,
  inlineImages,
  setInlineImages,
  onOpenCropperForInline,
  onFileUpload,
}: StoryParagraphsEditorProps) {
  const handleParagraphChange = (index: number, val: string) => {
    const updated = [...paragraphs];
    updated[index] = val;
    setParagraphs(updated);
  };

  const handleParagraphKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
    index: number
  ) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const updated = [...paragraphs];
      updated.splice(index + 1, 0, '');
      setParagraphs(updated);
      setTimeout(() => {
        const nextArea = document.getElementById(`story-para-${index + 1}`);
        if (nextArea) nextArea.focus();
      }, 50);
    } else if (e.key === 'Backspace' && paragraphs[index] === '' && paragraphs.length > 1) {
      e.preventDefault();
      const updated = [...paragraphs];
      updated.splice(index, 1);
      setParagraphs(updated);
      setTimeout(() => {
        const prevArea = document.getElementById(`story-para-${Math.max(0, index - 1)}`);
        if (prevArea) prevArea.focus();
      }, 50);
    }
  };

  const handleAddParagraph = () => {
    setParagraphs((prev) => [...prev, '']);
  };

  const handleRemoveParagraph = (index: number) => {
    if (paragraphs.length <= 1) {
      setParagraphs(['']);
      return;
    }
    const updated = [...paragraphs];
    updated.splice(index, 1);
    setParagraphs(updated);
  };

  const handleAddInlineImage = (paragraphIndex: number) => {
    const newItem: InlineImageItem = {
      id: `inline-img-${Date.now()}`,
      imageUrl: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=1000&auto=format&fit=crop&q=80',
      caption: 'Add image description and credits...',
      paragraphIndex,
    };
    setInlineImages((prev) => [...prev, newItem]);
  };

  const handleRemoveInlineImage = (id: string) => {
    setInlineImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleUpdateInlineCaption = (id: string, caption: string) => {
    setInlineImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, caption } : img))
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
        <label className="block text-xs font-bold text-neutral-700">Story Body Content</label>
        <span className="text-[11px] text-neutral-400">
          Press <kbd className="px-1.5 py-0.5 bg-neutral-100 border border-neutral-300 rounded-sm font-mono text-[10px]">Enter</kbd> to start new paragraph
        </span>
      </div>

      <div className="space-y-4">
        {paragraphs.map((pText, pIdx) => {
          const matchingImages = inlineImages.filter((img) => img.paragraphIndex === pIdx);

          return (
            <div key={pIdx} className="space-y-3">
              {/* Paragraph Area */}
              <div className="relative group bg-white border border-neutral-200 rounded-xl p-3 focus-within:ring-2 focus-within:ring-neutral-950 focus-within:border-transparent transition-all">
                <div className="flex items-center justify-between mb-1.5 text-[11px] font-bold text-neutral-400 font-mono">
                  <span>Paragraph #{pIdx + 1}</span>
                  <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1.5 transition-opacity">
                    <button
                      type="button"
                      onClick={() => handleAddInlineImage(pIdx)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-md text-[11px] font-semibold cursor-pointer"
                      title="Attach inline image below this paragraph"
                    >
                      <ImageIcon className="w-3 h-3" />
                      <span>Attach Photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveParagraph(pIdx)}
                      className="p-1 text-neutral-400 hover:text-rose-600 rounded-md cursor-pointer"
                      title="Delete paragraph"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <textarea
                  id={`story-para-${pIdx}`}
                  rows={3}
                  placeholder={`Write paragraph ${pIdx + 1}...`}
                  value={pText}
                  onChange={(e) => handleParagraphChange(pIdx, e.target.value)}
                  onKeyDown={(e) => handleParagraphKeyDown(e, pIdx)}
                  className="w-full bg-transparent text-sm leading-relaxed text-neutral-900 focus:outline-hidden font-serif resize-none"
                />
              </div>

              {/* Attached Inline Images */}
              {matchingImages.map((inlineImg) => (
                <div
                  key={inlineImg.id}
                  className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl space-y-2 ml-4"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-neutral-700">
                    <div className="flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-neutral-600" />
                      <span>Attached Inline Image</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveInlineImage(inlineImg.id)}
                      className="text-neutral-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 items-start">
                    <img
                      src={inlineImg.imageUrl}
                      alt="Inline Asset"
                      className="w-full sm:w-48 h-28 object-cover rounded-lg border border-neutral-300 bg-neutral-100"
                    />
                    <div className="space-y-2 flex-1 w-full">
                      <input
                        type="text"
                        placeholder="Image caption / credit..."
                        value={inlineImg.caption}
                        onChange={(e) => handleUpdateInlineCaption(inlineImg.id, e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-neutral-300 rounded-lg text-xs"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenCropperForInline(inlineImg)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-neutral-300 hover:bg-neutral-100 text-neutral-800 rounded-lg text-xs font-semibold cursor-pointer shadow-2xs"
                        >
                          <Crop className="w-3 h-3" />
                          <span>16:9 Crop Tool</span>
                        </button>
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-neutral-300 hover:bg-neutral-100 text-neutral-800 rounded-lg text-xs font-semibold cursor-pointer shadow-2xs">
                          <Upload className="w-3 h-3" />
                          <span>Replace</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              onFileUpload(e, (url) => {
                                setInlineImages((prev) =>
                                  prev.map((img) =>
                                    img.id === inlineImg.id ? { ...img, imageUrl: url } : img
                                  )
                                );
                              })
                            }
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleAddParagraph}
        className="inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>Add Paragraph</span>
      </button>
    </div>
  );
}
