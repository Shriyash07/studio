'use client';
import type { CaptionResult } from '@/types';
import {
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  SidebarGroupLabel,
} from '@/components/ui/sidebar';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

type HistorySidebarProps = {
  history: CaptionResult[];
  onSelectItem: (item: CaptionResult) => void;
  selectedItemId?: string | null;
};

export function HistorySidebar({ history, onSelectItem, selectedItemId }: HistorySidebarProps) {
  return (
    <>
      <SidebarHeader className="border-b">
        <div className="flex h-12 items-center justify-between">
            <h2 className="px-2 font-headline text-2xl">History</h2>
            <SidebarTrigger />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {history.length === 0 && (
            <SidebarGroupLabel>
              <div className="p-4 text-center text-sm text-muted-foreground">
                Your generated captions will appear here.
              </div>
            </SidebarGroupLabel>
          )}
          {history.map((item) => (
            <SidebarMenuItem key={item.id}>
              <SidebarMenuButton
                onClick={() => onSelectItem(item)}
                className={cn(
                  "h-auto justify-start p-2",
                  item.id === selectedItemId && "bg-primary/20 hover:bg-primary/30"
                )}
                isActive={item.id === selectedItemId}
                size="lg"
                tooltip={{
                  children: item.emotionalCaption,
                  side: "right",
                  align: "start"
                }}
              >
                <Image
                  src={item.imageUrl}
                  alt={item.imageHint}
                  data-ai-hint={item.imageHint}
                  width={64}
                  height={48}
                  className="shrink-0 rounded-md object-cover"
                />
                <div className="flex flex-col items-start gap-1 overflow-hidden">
                  <span className="truncate text-sm font-medium">
                    {item.emotionalCaption}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(item.createdAt, { addSuffix: true })}
                  </span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </>
  );
}
