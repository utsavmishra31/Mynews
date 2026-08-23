'use client';

import React from 'react';
import { Upload, Crop, Trash2, Plus } from 'lucide-react';
import { InlineImageItem } from '@/components/cms/StoryLivePreview';

export interface StoryWritingCanvasProps {
  imageUrl: string;
  setImageUrl: (url: string) => void;
  imageCaption: string;
  setImageCaption: (caption: string) => void;
  title: string;
  handleTitleChange: (val: string) => void;
  titleTextareaRef: React.RefObject<HTMLTextAreaElement | null>;
  paragraphs: string[];
  paragraphRefs: React.MutableRefObject<(HTMLTextAreaElement | null)[]>;
  handleParagraphChange: (index: number, text: string) => void;
  handleParagraphKeyDown: (index: number, e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  inlineImages: InlineImageItem[];
  handleUploadInlineForParagraph: (paragraphIndex: number, e: React.ChangeEvent<HTMLInputElement>) => void;
  handleUpdateInlineImage: (id: string, field: 'imageUrl' | 'caption', value: string) => void;
  handleDeleteInlineImage: (id: string) => void;
  dragOverParaIndex: number | null;
  setDragOverParaIndex: (val: number | null) => void;
  draggingImageId: string | null;
  setDraggingImageId: (val: string | null) => void;
  handleSwapOrMoveInlineImageToParagraph: (draggedId: string, targetParaIndex: number) => void;
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>, onSuccess: (url: string) => void) => void;
  setCropperTarget: (target: 'featured' | { type: 'inline'; id: string }) => void;
  setCropperImageSrc: (src: string) => void;
  setCropperOpen: (open: boolean) => void;
  dynamicReadTime: string;
}

export default function StoryWritingCanvas({
  imageUrl,
  setImageUrl,
  imageCaption,
  setImageCaption,
  title,
  handleTitleChange,
  titleTextareaRef,
  paragraphs,
  paragraphRefs,
  handleParagraphChange,
  handleParagraphKeyDown,
  inlineImages,
  handleUploadInlineForParagraph,
  handleUpdateInlineImage,
  handleDeleteInlineImage,
  dragOverParaIndex,
  setDragOverParaIndex,
  draggingImageId,
  setDraggingImageId,
  handleSwapOrMoveInlineImageToParagraph,
  handleFileUpload,
  setCropperTarget,
  setCropperImageSrc,
  setCropperOpen,
  dynamicReadTime,
}: StoryWritingCanvasProps) {
  return (
    <div className="lg:col-span-8 bg-white border border-neutral-200 rounded-2xl p-6 sm:p-10 shadow-xs space-y-8">
      {/* Top Featured Cover Image Box */}
      <div className="space-y-3">
        {imageUrl ? (
          <div className="relative aspect-16/9 overflow-hidden bg-neutral-100 border border-neutral-200 group/featured">
            <img
              src={imageUrl}
              alt="Story Featured Image"
              className="w-full h-full object-cover select-none"
            />

            <div className="absolute inset-0 bg-neutral-950/60 opacity-0 group-hover/featured:opacity-100 transition-opacity flex flex-wrap items-center justify-center gap-2 p-4">
              <button
                type="button"
                onClick={() => {
                  setCropperTarget('featured');
                  setCropperImageSrc(imageUrl);
                  setCropperOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-neutral-950 text-xs font-bold cursor-pointer hover:bg-neutral-100 transition-colors shadow-xs"
              >
                <Crop className="w-3.5 h-3.5" />
                <span>Crop / Reposition</span>
              </button>

              <label className="px-4 py-2 bg-white/90 text-neutral-950 text-xs font-bold cursor-pointer hover:bg-white transition-colors shadow-xs">
                Change Image
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleFileUpload(e, (url) => {
                      setImageUrl(url);
                      setCropperTarget('featured');
                      setCropperImageSrc(url);
                      setCropperOpen(true);
                    })
                  }
                />
              </label>

              <button
                type="button"
                onClick={() => setImageUrl('')}
                className="px-4 py-2 bg-rose-600 text-white text-xs font-bold cursor-pointer hover:bg-rose-700 transition-colors shadow-xs"
              >
                Remove
              </button>
            </div>
          </div>
        ) : (
          <label className="w-full aspect-16/7 border-2 border-dashed border-neutral-300 hover:border-neutral-950 bg-neutral-50 hover:bg-neutral-100/70 flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-all group">
            <div className="p-3.5 bg-white group-hover:scale-110 transition-transform shadow-xs text-neutral-700 mb-2 border border-neutral-200">
              <Upload className="w-5 h-5" />
            </div>
            <span className="font-bold text-sm text-neutral-900 block">
              Click to Upload Featured Image from Device
            </span>
            <span className="text-xs text-neutral-500 mt-1 block">
              Supports high-resolution JPG, PNG, WebP (with 16:9 positioning cropper)
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) =>
                handleFileUpload(e, (url) => {
                  setImageUrl(url);
                  setCropperTarget('featured');
                  setCropperImageSrc(url);
                  setCropperOpen(true);
                })
              }
            />
          </label>
        )}

        {/* Caption input */}
        <div>
          <input
            type="text"
            placeholder="Featured Image Caption / Photo credit..."
            value={imageCaption}
            onChange={(e) => setImageCaption(e.target.value)}
            className="w-full px-3.5 py-2 border border-neutral-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-neutral-950 font-sans"
          />
        </div>
      </div>

      {/* Title Textarea */}
      <div className="pt-2">
        <textarea
          ref={titleTextareaRef}
          rows={1}
          placeholder="Title"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          className="w-full text-2xl sm:text-3xl font-extrabold text-neutral-950 border-0 outline-none focus:outline-none focus:ring-0 px-0 py-1 font-serif placeholder:text-neutral-300 bg-transparent resize-none overflow-hidden leading-snug break-words"
        />
      </div>

      {/* Description & Dynamic Paragraphs */}
      <div className="space-y-5 pt-2">
        {paragraphs.map((paraText, pIdx) => {
          const inlineImgsForThis = inlineImages.filter((img) => img.paragraphIndex === pIdx);
          const isDragTarget = dragOverParaIndex === pIdx;

          return (
            <div
              key={pIdx}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (dragOverParaIndex !== pIdx) setDragOverParaIndex(pIdx);
              }}
              onDragLeave={(e) => {
                if (e.currentTarget.contains(e.relatedTarget as Node)) return;
                setDragOverParaIndex(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                const imgId = e.dataTransfer.getData('text/plain') || draggingImageId;
                if (imgId) {
                  handleSwapOrMoveInlineImageToParagraph(imgId, pIdx);
                }
                setDraggingImageId(null);
                setDragOverParaIndex(null);
              }}
              className={`relative group/para space-y-3 transition-all ${
                isDragTarget ? 'bg-neutral-100/80 ring-2 ring-neutral-950 ring-dashed p-1 -m-1' : ''
              }`}
            >
              {/* Hover + Icon to Add Inline Image */}
              <div className="absolute -left-6 sm:-left-7 top-2 z-10 flex items-center justify-center">
                <label
                  className="w-5 h-5 rounded-full border border-neutral-300 bg-white hover:bg-neutral-950 hover:text-white text-neutral-500 transition-all opacity-0 group-hover/para:opacity-100 flex items-center justify-center cursor-pointer shadow-xs"
                  title="Add inline image after this line"
                >
                  <Plus className="w-3 h-3" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUploadInlineForParagraph(pIdx, e)}
                  />
                </label>
              </div>

              {/* Paragraph Textarea */}
              <textarea
                ref={(el) => {
                  paragraphRefs.current[pIdx] = el;
                }}
                rows={1}
                placeholder={pIdx === 0 ? "Tell your story... (Press 'Enter' for new paragraph)" : 'Continue writing...'}
                value={paraText}
                onChange={(e) => handleParagraphChange(pIdx, e.target.value)}
                onKeyDown={(e) => handleParagraphKeyDown(pIdx, e)}
                className="w-full px-0 py-1 bg-transparent text-base sm:text-lg leading-relaxed text-neutral-900 font-medium border-0 outline-none focus:outline-none focus:ring-0 font-serif resize-none overflow-hidden placeholder:font-sans placeholder:text-neutral-300 placeholder:font-normal"
              />

              {/* Render All Inline Images attached to this paragraph */}
              {inlineImgsForThis.map((inlineImg) => {
                return (
                  <div
                    key={inlineImg.id}
                    className="relative space-y-2 pt-2 group/inline"
                  >
                    <div className="relative aspect-16/9 overflow-hidden bg-neutral-100 border border-neutral-200 shadow-xs">
                      <img
                        src={inlineImg.imageUrl}
                        alt="Inline Image"
                        className="w-full h-full object-cover"
                      />

                      {/* Hover Action Bar */}
                      <div className="absolute inset-0 bg-neutral-950/60 opacity-0 group-hover/inline:opacity-100 transition-opacity flex flex-wrap items-center justify-center gap-2 p-4">
                        <button
                          type="button"
                          onClick={() => {
                            setCropperTarget({ type: 'inline', id: inlineImg.id });
                            setCropperImageSrc(inlineImg.imageUrl);
                            setCropperOpen(true);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white text-neutral-950 text-xs font-bold cursor-pointer hover:bg-neutral-100 transition-colors shadow-xs"
                        >
                          <Crop className="w-3.5 h-3.5" />
                          <span>Crop / Reposition</span>
                        </button>

                        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/90 text-neutral-950 text-xs font-bold cursor-pointer hover:bg-white transition-colors shadow-xs">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Change Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleFileUpload(e, (url) => {
                                handleUpdateInlineImage(inlineImg.id, 'imageUrl', url);
                                setCropperTarget({ type: 'inline', id: inlineImg.id });
                                setCropperImageSrc(url);
                                setCropperOpen(true);
                              })
                            }
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() => handleDeleteInlineImage(inlineImg.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 text-white text-xs font-bold cursor-pointer hover:bg-rose-700 transition-colors shadow-xs"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>

                    {/* Caption Field */}
                    <div>
                      <input
                        type="text"
                        placeholder="Inline photo caption / attribution..."
                        value={inlineImg.caption}
                        onChange={(e) =>
                          handleUpdateInlineImage(
                            inlineImg.id,
                            'caption',
                            e.target.value
                          )
                        }
                        className="w-full px-3.5 py-2 border border-neutral-200 text-xs font-sans text-neutral-800 placeholder:text-neutral-400 focus:outline-hidden focus:ring-2 focus:ring-neutral-950"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Bottom helper tip */}
      <div className="pt-6 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-400 font-sans">
        <span>Tip: Press <strong>Enter</strong> to create a new paragraph • Click <strong>+</strong> on any line to add inline image</span>
        <span>{dynamicReadTime}</span>
      </div>
    </div>
  );
}
