'use client';

import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
} from '@/components/ui/sidebar';
import { AppHeader } from '@/components/header';
import { HistorySidebar } from '@/components/history-sidebar';
import { ImageUploader } from '@/components/image-uploader';
import { CaptionResultDisplay } from '@/components/caption-result';
import { useEmotiCap } from '@/hooks/use-emoticap';

export function AppShell() {
  const { 
    history, 
    currentResult, 
    isLoading, 
    generateCaption,
    selectHistoryItem 
  } = useEmotiCap();

  return (
    <SidebarProvider>
      <div className="flex min-h-screen flex-col">
        <AppHeader />
        <div className="flex flex-1">
          <Sidebar>
            <HistorySidebar 
              history={history} 
              onSelectItem={selectHistoryItem}
              selectedItemId={currentResult?.id}
            />
          </Sidebar>
          <SidebarInset className="flex-1">
            <div className="container mx-auto p-4 md:p-8">
              <div className="grid gap-8 lg:grid-cols-5">
                <div className="lg:col-span-2">
                  <ImageUploader onUpload={generateCaption} isLoading={isLoading} />
                </div>
                <div className="lg:col-span-3">
                  <CaptionResultDisplay result={currentResult} isLoading={isLoading} />
                </div>
              </div>
            </div>
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  );
}
