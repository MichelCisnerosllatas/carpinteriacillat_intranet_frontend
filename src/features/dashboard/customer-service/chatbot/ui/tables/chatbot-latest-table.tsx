'use client'

import { ChevronRight } from 'lucide-react'
import { useCan } from '@/features/auth/hooks/usePermission'
import { Badge } from '@/shared/ui/badge'
import { TextLink } from '@/shared/ui/text-link'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import type { ChatbotLatestDto } from '../../model/chatbot.dto'
import type { PageBlock } from '@/features/dashboard/shared/model/dashboard-page.dto'
import type { BlockView } from '@/features/dashboard/shared/lib/use-block-view'
import { formatDateTime } from '@/shared/lib/date'
import { formatCount } from '@/features/dashboard/shared/lib/formatters'
import { LinkedTableRow } from '@/features/dashboard/shared/ui/tables/linked-table-row'
import { DashboardWidgetCard } from '@/features/dashboard/shared/ui/states/dashboard-widget-card'

type Props = {
  view: BlockView<PageBlock<ChatbotLatestDto>>
  onRetry: () => void
}

// Lista resumida de las últimas conversaciones del periodo (sin datos del visitante).
// Regla de clic V6 §3: la fila abre la conversación en su módulo, SOLO con chatbot_conversations.view;
// sin ese permiso las filas no son clickeables.
export function ChatbotLatestTable({ view, onRetry }: Props) {
  const canSeeConversations = useCan('chatbot_conversations.view')

  return (
    <DashboardWidgetCard
      title='Últimas conversaciones'
      description={(block) => `Hasta ${block.limit} conversaciones del periodo`}
      view={view}
      onRetry={onRetry}
      isEmpty={(block) => block.items.length === 0}
      emptyMessage='Sin conversaciones en el periodo.'
      footer={
        canSeeConversations ? (
          <TextLink href='/chatbot/conversations' icon={<ChevronRight />}>
            Ir a Conversaciones
          </TextLink>
        ) : undefined
      }
    >
      {(block) => (
        <div className='overflow-x-auto'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Inicio</TableHead>
                <TableHead>Opción elegida</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className='text-right'>Mensajes</TableHead>
                <TableHead>Último mensaje</TableHead>
                {canSeeConversations && (
                  <TableHead className='w-10'>
                    <span className='sr-only'>Abrir</span>
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {block.items.map((conversation) => (
                <LinkedTableRow
                  key={conversation.id}
                  href={canSeeConversations ? `/chatbot/conversations/${conversation.id}` : undefined}
                  label={`Abrir conversación del ${formatDateTime(conversation.started_at)}`}
                  hasLinkColumn={canSeeConversations}
                >
                  <TableCell className='tabular-nums'>{formatDateTime(conversation.started_at)}</TableCell>
                  <TableCell className='max-w-[200px] truncate'>{conversation.option_title ?? 'Sin opción'}</TableCell>
                  <TableCell>
                    <Badge variant='outline'>{conversation.status_label}</Badge>
                  </TableCell>
                  <TableCell className='text-right tabular-nums'>{formatCount(conversation.messages_count)}</TableCell>
                  <TableCell className='tabular-nums'>{formatDateTime(conversation.last_message_at)}</TableCell>
                </LinkedTableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </DashboardWidgetCard>
  )
}
