"use client";

import * as React from "react";

import { Container } from "@/components/shared/container";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { AIHealthDisclaimer } from "@/features/ai-assistant/components/ai-health-disclaimer";
import { AssistantHeader } from "@/features/ai-assistant/components/assistant-header";
import { AssistantSidebar } from "@/features/ai-assistant/components/assistant-sidebar";
import { ChatComposer } from "@/features/ai-assistant/components/chat-composer";
import { ChatConversation } from "@/features/ai-assistant/components/chat-conversation";
import { ChatLoginPrompt } from "@/features/ai-assistant/components/chat-login-prompt";
import { NewConversationDialog } from "@/features/ai-assistant/components/new-conversation-dialog";
import { useAIChat } from "@/features/ai-assistant/hooks/use-ai-chat";
import { useAuth } from "@/features/auth/hooks/use-auth";
import type { AuthUser } from "@/features/auth/types/auth.types";

function AIHealthAssistantWorkspace({ user }: { user: AuthUser }) {
  const {
    messages,
    isSending,
    language,
    draft,
    isDemoPreview,
    hasConversation,
    setDraft,
    setLanguage,
    sendMessage,
    retryMessage,
    cancelActiveRequest,
    startNewChat,
  } = useAIChat();

  const composerRef = React.useRef<HTMLTextAreaElement | null>(null);
  const [newChatDialogOpen, setNewChatDialogOpen] = React.useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = React.useState(false);

  const focusComposer = React.useCallback(() => {
    window.setTimeout(() => {
      composerRef.current?.focus();
    }, 0);
  }, []);

  const handleSelectSuggestion = React.useCallback(
    (prompt: string) => {
      setDraft(prompt);
      focusComposer();
    },
    [setDraft, focusComposer]
  );

  const handleRequestNewChat = React.useCallback(() => {
    if (!hasConversation) {
      setDraft("");
      focusComposer();
      return;
    }
    setNewChatDialogOpen(true);
  }, [hasConversation, setDraft, focusComposer]);

  const handleConfirmNewChat = React.useCallback(() => {
    startNewChat();
    focusComposer();
  }, [startNewChat, focusComposer]);

  return (
    <Container className="py-4 sm:py-6">
      <div className="mx-auto flex min-h-[calc(100dvh-11rem)] max-w-[1360px] flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-sm lg:h-[calc(100dvh-10rem)] lg:flex-row">
        {/* Desktop Assistant Sidebar */}
        <aside
          aria-label="Assistant tools"
          className="hidden w-[270px] shrink-0 border-r border-border bg-card lg:block"
        >
          <AssistantSidebar
            hasConversation={hasConversation}
            onRequestNewChat={handleRequestNewChat}
            onSelectStarter={handleSelectSuggestion}
          />
        </aside>

        {/* Main Conversation Region */}
        <div className="flex min-w-0 flex-1 flex-col">
          <AssistantHeader
            hasConversation={hasConversation}
            isDemoPreview={isDemoPreview}
            onRequestNewChat={handleRequestNewChat}
            onOpenMobileTools={() => setMobileToolsOpen(true)}
          />

          <ChatConversation
            messages={messages}
            isSending={isSending}
            patientName={user.name}
            patientImage={user.profileImage}
            onSelectSuggestion={handleSelectSuggestion}
            onRetryMessage={(msgId) => void retryMessage(msgId)}
            onCancelActiveRequest={cancelActiveRequest}
          />

          {/* Composer & Concise Disclaimer */}
          <div className="shrink-0 space-y-2.5 border-t border-border/80 bg-background/95 px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:px-6">
            <div className="mx-auto max-w-3xl space-y-2">
              <ChatComposer
                value={draft}
                language={language}
                isSending={isSending}
                textareaRef={composerRef}
                onChange={setDraft}
                onLanguageChange={setLanguage}
                onSubmit={() => {
                  void sendMessage().then((sent) => {
                    if (sent) {
                      focusComposer();
                    }
                  });
                }}
                onCancel={cancelActiveRequest}
                onEscape={() => setMobileToolsOpen(false)}
              />

              <AIHealthDisclaimer compact />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Assistant Tools Drawer */}
      <Sheet open={mobileToolsOpen} onOpenChange={setMobileToolsOpen}>
        <SheetContent
          side="left"
          className="flex w-[86vw] max-w-[320px] flex-col p-0"
        >
          <SheetHeader className="border-b border-border px-4 py-3.5">
            <SheetTitle className="text-base">Assistant Tools</SheetTitle>
            <SheetDescription className="text-xs">
              Quick questions, navigation, and safety resources.
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto">
            <AssistantSidebar
              hasConversation={hasConversation}
              onRequestNewChat={handleRequestNewChat}
              onSelectStarter={handleSelectSuggestion}
              onNavigate={() => setMobileToolsOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>

      <NewConversationDialog
        open={newChatDialogOpen}
        onOpenChange={setNewChatDialogOpen}
        onConfirm={handleConfirmNewChat}
      />
    </Container>
  );
}

export function AIHealthAssistant() {
  const { user, status, isAuthenticated, role } = useAuth();

  if (status === "initializing") {
    return (
      <Container className="flex min-h-[60vh] items-center justify-center py-16">
        <LoadingSpinner
          size="lg"
          label="Checking your CareSync session..."
          centered
        />
      </Container>
    );
  }

  if (!isAuthenticated || !user) {
    return <ChatLoginPrompt mode="guest" />;
  }

  if (role !== "patient") {
    return <ChatLoginPrompt mode="non-patient" role={role} />;
  }

  // Keying by user.id automatically unmounts and clears all private memory
  // if the authenticated patient signs out or switches accounts.
  return <AIHealthAssistantWorkspace key={user.id} user={user} />;
}
