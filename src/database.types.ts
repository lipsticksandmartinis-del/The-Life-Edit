
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "achievements": {
                  Row: {
                    "created_at": string,"id": string,"key": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"key": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"key"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"audit_scores": {
                  Row: {
                    "audit_id": string,"created_at": string,"id": string,"label": string,"score": number,"sort": number,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "audit_id": string,"created_at"?: string,"id"?: string,"label": string,"score": number,"sort"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "audit_id"?: string,"created_at"?: string,"id"?: string,"label"?: string,"score"?: number,"sort"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "audit_scores_audit_id_fkey"
      columns: ["user_id","audit_id"]
isOneToOne: false
      referencedRelation: "audits"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"audits": {
                  Row: {
                    "actions": string,"created_at": string,"id": string,"month": string,"reflection": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actions"?: string,"created_at"?: string,"id"?: string,"month": string,"reflection"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "actions"?: string,"created_at"?: string,"id"?: string,"month"?: string,"reflection"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"bills": {
                  Row: {
                    "amount": number,"created_at": string,"due_on": string,"id": string,"name": string,"paid_on": string | null,"transaction_id": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"created_at"?: string,"due_on": string,"id"?: string,"name": string,"paid_on"?: string | null,"transaction_id"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "amount"?: number,"created_at"?: string,"due_on"?: string,"id"?: string,"name"?: string,"paid_on"?: string | null,"transaction_id"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "bills_transaction_id_fkey"
      columns: ["user_id","transaction_id"]
isOneToOne: false
      referencedRelation: "transactions"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"board_items": {
                  Row: {
                    "board_id": string,"color": string,"content": string,"created_at": string,"h": number,"id": string,"kind": string,"media_id": string | null,"rotation": number,"updated_at": string,"user_id": string,"w": number,"x": number,"y": number,"z": number
                  }
                  ComputedFields: never
                  Insert: {
                    "board_id": string,"color"?: string,"content"?: string,"created_at"?: string,"h"?: number,"id"?: string,"kind": string,"media_id"?: string | null,"rotation"?: number,"updated_at"?: string,"user_id"?: string,"w"?: number,"x"?: number,"y"?: number,"z"?: number
                  }
                  Update: {
                    "board_id"?: string,"color"?: string,"content"?: string,"created_at"?: string,"h"?: number,"id"?: string,"kind"?: string,"media_id"?: string | null,"rotation"?: number,"updated_at"?: string,"user_id"?: string,"w"?: number,"x"?: number,"y"?: number,"z"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "board_items_board_id_fkey"
      columns: ["user_id","board_id"]
isOneToOne: false
      referencedRelation: "boards"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "board_items_media_id_fkey"
      columns: ["user_id","media_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"boards": {
                  Row: {
                    "background": string,"created_at": string,"id": string,"sort": number,"title": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "background"?: string,"created_at"?: string,"id"?: string,"sort"?: number,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "background"?: string,"created_at"?: string,"id"?: string,"sort"?: number,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"books": {
                  Row: {
                    "author": string,"color": string,"created_at": string,"current_page": number,"finished_on": string | null,"genre": string,"id": string,"media_id": string | null,"pages": number | null,"rating": number | null,"recommend": boolean,"review": string,"status": string,"title": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author"?: string,"color"?: string,"created_at"?: string,"current_page"?: number,"finished_on"?: string | null,"genre"?: string,"id"?: string,"media_id"?: string | null,"pages"?: number | null,"rating"?: number | null,"recommend"?: boolean,"review"?: string,"status"?: string,"title": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "author"?: string,"color"?: string,"created_at"?: string,"current_page"?: number,"finished_on"?: string | null,"genre"?: string,"id"?: string,"media_id"?: string | null,"pages"?: number | null,"rating"?: number | null,"recommend"?: boolean,"review"?: string,"status"?: string,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "books_media_id_fkey"
      columns: ["user_id","media_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"budgets": {
                  Row: {
                    "amount": number,"category_id": string | null,"created_at": string,"id": string,"month": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"category_id"?: string | null,"created_at"?: string,"id"?: string,"month": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "amount"?: number,"category_id"?: string | null,"created_at"?: string,"id"?: string,"month"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "budgets_category_id_fkey"
      columns: ["user_id","category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"categories": {
                  Row: {
                    "archived": boolean,"color": string,"created_at": string,"id": string,"kind": string,"name": string,"sort": number,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "archived"?: boolean,"color"?: string,"created_at"?: string,"id"?: string,"kind": string,"name": string,"sort"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "archived"?: boolean,"color"?: string,"created_at"?: string,"id"?: string,"kind"?: string,"name"?: string,"sort"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"chapter_items": {
                  Row: {
                    "chapter_id": string,"created_at": string,"day": string,"id": string,"journal_entry_id": string | null,"media_id": string | null,"memory_id": string | null,"milestone_id": string | null,"quest_id": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "chapter_id": string,"created_at"?: string,"day"?: string,"id"?: string,"journal_entry_id"?: string | null,"media_id"?: string | null,"memory_id"?: string | null,"milestone_id"?: string | null,"quest_id"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "chapter_id"?: string,"created_at"?: string,"day"?: string,"id"?: string,"journal_entry_id"?: string | null,"media_id"?: string | null,"memory_id"?: string | null,"milestone_id"?: string | null,"quest_id"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "chapter_items_chapter_id_fkey"
      columns: ["user_id","chapter_id"]
isOneToOne: false
      referencedRelation: "chapters"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "chapter_items_journal_entry_id_fkey"
      columns: ["user_id","journal_entry_id"]
isOneToOne: false
      referencedRelation: "journal_entries"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "chapter_items_media_id_fkey"
      columns: ["user_id","media_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "chapter_items_memory_id_fkey"
      columns: ["user_id","memory_id"]
isOneToOne: false
      referencedRelation: "memories"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "chapter_items_milestone_id_fkey"
      columns: ["user_id","milestone_id"]
isOneToOne: false
      referencedRelation: "milestones"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "chapter_items_quest_id_fkey"
      columns: ["user_id","quest_id"]
isOneToOne: false
      referencedRelation: "quests"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"chapters": {
                  Row: {
                    "color": string,"cover": string,"created_at": string,"ends_on": string | null,"id": string,"media_id": string | null,"note": string,"starts_on": string,"title": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "color"?: string,"cover"?: string,"created_at"?: string,"ends_on"?: string | null,"id"?: string,"media_id"?: string | null,"note"?: string,"starts_on"?: string,"title": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "color"?: string,"cover"?: string,"created_at"?: string,"ends_on"?: string | null,"id"?: string,"media_id"?: string | null,"note"?: string,"starts_on"?: string,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "chapters_media_id_fkey"
      columns: ["user_id","media_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"daily_priorities": {
                  Row: {
                    "created_at": string,"day": string,"id": string,"slot": number,"task_id": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"day": string,"id"?: string,"slot": number,"task_id": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"day"?: string,"id"?: string,"slot"?: number,"task_id"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "daily_priorities_task_id_fkey"
      columns: ["user_id","task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"events": {
                  Row: {
                    "all_day": boolean,"color": string,"countdown": boolean,"created_at": string,"description": string,"end_time": string | null,"ends_on": string,"id": string,"kind": string,"location": string,"start_time": string | null,"starts_on": string,"title": string,"updated_at": string,"user_id": string,"yearly": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "all_day"?: boolean,"color"?: string,"countdown"?: boolean,"created_at"?: string,"description"?: string,"end_time"?: string | null,"ends_on": string,"id"?: string,"kind"?: string,"location"?: string,"start_time"?: string | null,"starts_on": string,"title": string,"updated_at"?: string,"user_id"?: string,"yearly"?: boolean
                  }
                  Update: {
                    "all_day"?: boolean,"color"?: string,"countdown"?: boolean,"created_at"?: string,"description"?: string,"end_time"?: string | null,"ends_on"?: string,"id"?: string,"kind"?: string,"location"?: string,"start_time"?: string | null,"starts_on"?: string,"title"?: string,"updated_at"?: string,"user_id"?: string,"yearly"?: boolean
                  }
                  Relationships: [
                    
                  ]
                },"evidence": {
                  Row: {
                    "body": string,"category_id": string | null,"created_at": string,"day": string,"id": string,"media_id": string | null,"title": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string,"category_id"?: string | null,"created_at"?: string,"day": string,"id"?: string,"media_id"?: string | null,"title": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "body"?: string,"category_id"?: string | null,"created_at"?: string,"day"?: string,"id"?: string,"media_id"?: string | null,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "evidence_category_id_fkey"
      columns: ["user_id","category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "evidence_media_id_fkey"
      columns: ["user_id","media_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"experiences": {
                  Row: {
                    "category_id": string | null,"created_at": string,"description": string,"done_on": string | null,"id": string,"media_id": string | null,"place": string,"planned_on": string | null,"reflection": string,"title": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id"?: string | null,"created_at"?: string,"description"?: string,"done_on"?: string | null,"id"?: string,"media_id"?: string | null,"place"?: string,"planned_on"?: string | null,"reflection"?: string,"title": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "category_id"?: string | null,"created_at"?: string,"description"?: string,"done_on"?: string | null,"id"?: string,"media_id"?: string | null,"place"?: string,"planned_on"?: string | null,"reflection"?: string,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "experiences_category_id_fkey"
      columns: ["user_id","category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "experiences_media_id_fkey"
      columns: ["user_id","media_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"finance_reflections": {
                  Row: {
                    "answers": NonNullable<Json>,"created_at": string,"id": string,"month": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answers"?: NonNullable<Json>,"created_at"?: string,"id"?: string,"month": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "answers"?: NonNullable<Json>,"created_at"?: string,"id"?: string,"month"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"focus_sessions": {
                  Row: {
                    "created_at": string,"day": string,"id": string,"kind": string,"planned_seconds": number,"seconds": number,"started_at": string,"task_id": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"day": string,"id"?: string,"kind"?: string,"planned_seconds": number,"seconds": number,"started_at": string,"task_id"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"day"?: string,"id"?: string,"kind"?: string,"planned_seconds"?: number,"seconds"?: number,"started_at"?: string,"task_id"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "focus_sessions_task_id_fkey"
      columns: ["user_id","task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"goals": {
                  Row: {
                    "category_id": string | null,"completed_on": string | null,"created_at": string,"description": string,"id": string,"kind": string,"manual_progress": number,"progress_mode": string,"sort": number,"status": string,"target_date": string | null,"title": string,"updated_at": string,"user_id": string,"why": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id"?: string | null,"completed_on"?: string | null,"created_at"?: string,"description"?: string,"id"?: string,"kind"?: string,"manual_progress"?: number,"progress_mode"?: string,"sort"?: number,"status"?: string,"target_date"?: string | null,"title": string,"updated_at"?: string,"user_id"?: string,"why"?: string
                  }
                  Update: {
                    "category_id"?: string | null,"completed_on"?: string | null,"created_at"?: string,"description"?: string,"id"?: string,"kind"?: string,"manual_progress"?: number,"progress_mode"?: string,"sort"?: number,"status"?: string,"target_date"?: string | null,"title"?: string,"updated_at"?: string,"user_id"?: string,"why"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "goals_category_id_fkey"
      columns: ["user_id","category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"habit_logs": {
                  Row: {
                    "created_at": string,"day": string,"habit_id": string,"id": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"day": string,"habit_id": string,"id"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"day"?: string,"habit_id"?: string,"id"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "habit_logs_habit_id_fkey"
      columns: ["user_id","habit_id"]
isOneToOne: false
      referencedRelation: "habits"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"habit_pauses": {
                  Row: {
                    "created_at": string,"from_day": string,"habit_id": string,"id": string,"to_day": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"from_day": string,"habit_id": string,"id"?: string,"to_day"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"from_day"?: string,"habit_id"?: string,"id"?: string,"to_day"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "habit_pauses_habit_id_fkey"
      columns: ["user_id","habit_id"]
isOneToOne: false
      referencedRelation: "habits"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"habits": {
                  Row: {
                    "color": string,"created_at": string,"icon": string,"id": string,"name": string,"sort": number,"starts_on": string,"status": string,"updated_at": string,"user_id": string,"weekdays": (number)[]
                  }
                  ComputedFields: never
                  Insert: {
                    "color"?: string,"created_at"?: string,"icon"?: string,"id"?: string,"name": string,"sort"?: number,"starts_on"?: string,"status"?: string,"updated_at"?: string,"user_id"?: string,"weekdays"?: (number)[]
                  }
                  Update: {
                    "color"?: string,"created_at"?: string,"icon"?: string,"id"?: string,"name"?: string,"sort"?: number,"starts_on"?: string,"status"?: string,"updated_at"?: string,"user_id"?: string,"weekdays"?: (number)[]
                  }
                  Relationships: [
                    
                  ]
                },"ideas": {
                  Row: {
                    "body": string,"category_id": string | null,"created_at": string,"id": string,"project_id": string | null,"status": string,"task_id": string | null,"title": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string,"category_id"?: string | null,"created_at"?: string,"id"?: string,"project_id"?: string | null,"status"?: string,"task_id"?: string | null,"title": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "body"?: string,"category_id"?: string | null,"created_at"?: string,"id"?: string,"project_id"?: string | null,"status"?: string,"task_id"?: string | null,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ideas_category_id_fkey"
      columns: ["user_id","category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "ideas_project_id_fkey"
      columns: ["user_id","project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "ideas_task_id_fkey"
      columns: ["user_id","task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"inspirations": {
                  Row: {
                    "category_id": string | null,"created_at": string,"id": string,"kind": string,"note": string,"title": string,"updated_at": string,"url": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id"?: string | null,"created_at"?: string,"id"?: string,"kind"?: string,"note"?: string,"title": string,"updated_at"?: string,"url": string,"user_id"?: string
                  }
                  Update: {
                    "category_id"?: string | null,"created_at"?: string,"id"?: string,"kind"?: string,"note"?: string,"title"?: string,"updated_at"?: string,"url"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "inspirations_category_id_fkey"
      columns: ["user_id","category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"journal_entries": {
                  Row: {
                    "body": string,"created_at": string,"day": string,"id": string,"kind": string,"prompt": string,"title": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string,"created_at"?: string,"day": string,"id"?: string,"kind"?: string,"prompt"?: string,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "body"?: string,"created_at"?: string,"day"?: string,"id"?: string,"kind"?: string,"prompt"?: string,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"learning": {
                  Row: {
                    "color": string,"completed_on": string | null,"created_at": string,"id": string,"manual_progress": number,"notes": string,"progress_mode": string,"status": string,"title": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "color"?: string,"completed_on"?: string | null,"created_at"?: string,"id"?: string,"manual_progress"?: number,"notes"?: string,"progress_mode"?: string,"status"?: string,"title": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "color"?: string,"completed_on"?: string | null,"created_at"?: string,"id"?: string,"manual_progress"?: number,"notes"?: string,"progress_mode"?: string,"status"?: string,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"learning_resources": {
                  Row: {
                    "created_at": string,"done": boolean,"id": string,"learning_id": string,"title": string,"updated_at": string,"url": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"done"?: boolean,"id"?: string,"learning_id": string,"title": string,"updated_at"?: string,"url"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"done"?: boolean,"id"?: string,"learning_id"?: string,"title"?: string,"updated_at"?: string,"url"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "learning_resources_learning_id_fkey"
      columns: ["user_id","learning_id"]
isOneToOne: false
      referencedRelation: "learning"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"letters": {
                  Row: {
                    "body": string,"created_at": string,"id": string,"kind": string,"opened_at": string | null,"opens_on": string,"seal": string,"sealed_at": string | null,"title": string,"updated_at": string,"user_id": string,"written_on": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string,"created_at"?: string,"id"?: string,"kind"?: string,"opened_at"?: string | null,"opens_on": string,"seal"?: string,"sealed_at"?: string | null,"title"?: string,"updated_at"?: string,"user_id"?: string,"written_on": string
                  }
                  Update: {
                    "body"?: string,"created_at"?: string,"id"?: string,"kind"?: string,"opened_at"?: string | null,"opens_on"?: string,"seal"?: string,"sealed_at"?: string | null,"title"?: string,"updated_at"?: string,"user_id"?: string,"written_on"?: string
                  }
                  Relationships: [
                    
                  ]
                },"media": {
                  Row: {
                    "alt": string,"bytes": number,"created_at": string,"height": number,"id": string,"mime": string,"path": string,"updated_at": string,"user_id": string,"width": number
                  }
                  ComputedFields: never
                  Insert: {
                    "alt"?: string,"bytes"?: number,"created_at"?: string,"height"?: number,"id"?: string,"mime"?: string,"path": string,"updated_at"?: string,"user_id"?: string,"width"?: number
                  }
                  Update: {
                    "alt"?: string,"bytes"?: number,"created_at"?: string,"height"?: number,"id"?: string,"mime"?: string,"path"?: string,"updated_at"?: string,"user_id"?: string,"width"?: number
                  }
                  Relationships: [
                    
                  ]
                },"media_links": {
                  Row: {
                    "created_at": string,"id": string,"journal_entry_id": string | null,"media_id": string,"memory_id": string | null,"sort": number,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"journal_entry_id"?: string | null,"media_id": string,"memory_id"?: string | null,"sort"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"journal_entry_id"?: string | null,"media_id"?: string,"memory_id"?: string | null,"sort"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "media_links_journal_entry_id_fkey"
      columns: ["user_id","journal_entry_id"]
isOneToOne: false
      referencedRelation: "journal_entries"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "media_links_media_id_fkey"
      columns: ["user_id","media_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "media_links_memory_id_fkey"
      columns: ["user_id","memory_id"]
isOneToOne: false
      referencedRelation: "memories"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"memories": {
                  Row: {
                    "caption": string,"category_id": string | null,"created_at": string,"day": string,"id": string,"location": string,"paper": string,"reflection": string,"sticker": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "caption": string,"category_id"?: string | null,"created_at"?: string,"day": string,"id"?: string,"location"?: string,"paper"?: string,"reflection"?: string,"sticker"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "caption"?: string,"category_id"?: string | null,"created_at"?: string,"day"?: string,"id"?: string,"location"?: string,"paper"?: string,"reflection"?: string,"sticker"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "memories_category_id_fkey"
      columns: ["user_id","category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"milestones": {
                  Row: {
                    "created_at": string,"done": boolean,"goal_id": string | null,"id": string,"learning_id": string | null,"sort": number,"title": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"done"?: boolean,"goal_id"?: string | null,"id"?: string,"learning_id"?: string | null,"sort"?: number,"title": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"done"?: boolean,"goal_id"?: string | null,"id"?: string,"learning_id"?: string | null,"sort"?: number,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "milestones_goal_id_fkey"
      columns: ["user_id","goal_id"]
isOneToOne: false
      referencedRelation: "goals"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "milestones_learning_id_fkey"
      columns: ["user_id","learning_id"]
isOneToOne: false
      referencedRelation: "learning"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"no_buy": {
                  Row: {
                    "archived": boolean,"created_at": string,"ends_on": string,"id": string,"rules": string,"starts_on": string,"title": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "archived"?: boolean,"created_at"?: string,"ends_on": string,"id"?: string,"rules"?: string,"starts_on": string,"title": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "archived"?: boolean,"created_at"?: string,"ends_on"?: string,"id"?: string,"rules"?: string,"starts_on"?: string,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"no_buy_logs": {
                  Row: {
                    "created_at": string,"day": string,"id": string,"kept": boolean,"no_buy_id": string,"note": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"day": string,"id"?: string,"kept": boolean,"no_buy_id": string,"note"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"day"?: string,"id"?: string,"kept"?: boolean,"no_buy_id"?: string,"note"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "no_buy_logs_no_buy_id_fkey"
      columns: ["user_id","no_buy_id"]
isOneToOne: false
      referencedRelation: "no_buy"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"premium_events": {
                  Row: {
                    "created_at": string,"id": string,"item": string,"kind": string,"place": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"item"?: string,"kind": string,"place": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"item"?: string,"kind"?: string,"place"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"premium_waitlist": {
                  Row: {
                    "consent": string,"consented_at": string,"created_at": string,"email": string,"id": string,"interest": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "consent"?: string,"consented_at"?: string,"created_at"?: string,"email": string,"id"?: string,"interest"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "consent"?: string,"consented_at"?: string,"created_at"?: string,"email"?: string,"id"?: string,"interest"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"profiles": {
                  Row: {
                    "archetype": string,"background": string,"browser_notifications": boolean,"buddy": NonNullable<Json>,"charms": NonNullable<Json>,"collection": NonNullable<Json>,"companion": string,"companion_breaks": boolean,"companion_name": string,"cover": string,"cover_color": string,"created_at": string,"currency": string,"day_starts_at": number,"default_reminder": number,"elastic": string,"focus_minutes": number,"hour12": boolean,"id": string,"initials": string,"locale": string,"long_break": number,"long_every": number,"manifestation": string,"manifesto": string,"nav_collapsed": NonNullable<Json>,"notebooks": NonNullable<Json>,"onboarded_at": string | null,"personal_title": string,"preferred_name": string,"premium": NonNullable<Json>,"reminders_on": boolean,"short_break": number,"show_quest_ideas": boolean,"studio": NonNullable<Json>,"theme": string,"updated_at": string,"user_id": string,"week_starts_on": number,"widgets": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "archetype"?: string,"background"?: string,"browser_notifications"?: boolean,"buddy"?: NonNullable<Json>,"charms"?: NonNullable<Json>,"collection"?: NonNullable<Json>,"companion"?: string,"companion_breaks"?: boolean,"companion_name"?: string,"cover"?: string,"cover_color"?: string,"created_at"?: string,"currency"?: string,"day_starts_at"?: number,"default_reminder"?: number,"elastic"?: string,"focus_minutes"?: number,"hour12"?: boolean,"id"?: string,"initials"?: string,"locale"?: string,"long_break"?: number,"long_every"?: number,"manifestation"?: string,"manifesto"?: string,"nav_collapsed"?: NonNullable<Json>,"notebooks"?: NonNullable<Json>,"onboarded_at"?: string | null,"personal_title"?: string,"preferred_name"?: string,"premium"?: NonNullable<Json>,"reminders_on"?: boolean,"short_break"?: number,"show_quest_ideas"?: boolean,"studio"?: NonNullable<Json>,"theme"?: string,"updated_at"?: string,"user_id"?: string,"week_starts_on"?: number,"widgets"?: NonNullable<Json>
                  }
                  Update: {
                    "archetype"?: string,"background"?: string,"browser_notifications"?: boolean,"buddy"?: NonNullable<Json>,"charms"?: NonNullable<Json>,"collection"?: NonNullable<Json>,"companion"?: string,"companion_breaks"?: boolean,"companion_name"?: string,"cover"?: string,"cover_color"?: string,"created_at"?: string,"currency"?: string,"day_starts_at"?: number,"default_reminder"?: number,"elastic"?: string,"focus_minutes"?: number,"hour12"?: boolean,"id"?: string,"initials"?: string,"locale"?: string,"long_break"?: number,"long_every"?: number,"manifestation"?: string,"manifesto"?: string,"nav_collapsed"?: NonNullable<Json>,"notebooks"?: NonNullable<Json>,"onboarded_at"?: string | null,"personal_title"?: string,"preferred_name"?: string,"premium"?: NonNullable<Json>,"reminders_on"?: boolean,"short_break"?: number,"show_quest_ideas"?: boolean,"studio"?: NonNullable<Json>,"theme"?: string,"updated_at"?: string,"user_id"?: string,"week_starts_on"?: number,"widgets"?: NonNullable<Json>
                  }
                  Relationships: [
                    
                  ]
                },"projects": {
                  Row: {
                    "color": string,"created_at": string,"deadline": string | null,"description": string,"id": string,"name": string,"notes": string,"sort": number,"status": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "color"?: string,"created_at"?: string,"deadline"?: string | null,"description"?: string,"id"?: string,"name": string,"notes"?: string,"sort"?: number,"status"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "color"?: string,"created_at"?: string,"deadline"?: string | null,"description"?: string,"id"?: string,"name"?: string,"notes"?: string,"sort"?: number,"status"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"quests": {
                  Row: {
                    "created_at": string,"done_on": string | null,"id": string,"memory_id": string | null,"reflection": string,"scheduled_on": string | null,"status": string,"suggestion": string,"title": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"done_on"?: string | null,"id"?: string,"memory_id"?: string | null,"reflection"?: string,"scheduled_on"?: string | null,"status"?: string,"suggestion"?: string,"title": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"done_on"?: string | null,"id"?: string,"memory_id"?: string | null,"reflection"?: string,"scheduled_on"?: string | null,"status"?: string,"suggestion"?: string,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "quests_memory_id_fkey"
      columns: ["user_id","memory_id"]
isOneToOne: false
      referencedRelation: "memories"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"quotes": {
                  Row: {
                    "author": string,"body": string,"created_at": string,"favourite": boolean,"id": string,"kind": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author"?: string,"body": string,"created_at"?: string,"favourite"?: boolean,"id"?: string,"kind"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "author"?: string,"body"?: string,"created_at"?: string,"favourite"?: boolean,"id"?: string,"kind"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"reading_challenges": {
                  Row: {
                    "created_at": string,"id": string,"target": number,"updated_at": string,"user_id": string,"year": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"target": number,"updated_at"?: string,"user_id"?: string,"year": number
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"target"?: number,"updated_at"?: string,"user_id"?: string,"year"?: number
                  }
                  Relationships: [
                    
                  ]
                },"reminders": {
                  Row: {
                    "created_at": string,"dismissed_for": string | null,"event_id": string | null,"id": string,"minutes_before": number,"notified_for": string | null,"series_id": string | null,"task_id": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"dismissed_for"?: string | null,"event_id"?: string | null,"id"?: string,"minutes_before"?: number,"notified_for"?: string | null,"series_id"?: string | null,"task_id"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"dismissed_for"?: string | null,"event_id"?: string | null,"id"?: string,"minutes_before"?: number,"notified_for"?: string | null,"series_id"?: string | null,"task_id"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "reminders_event_id_fkey"
      columns: ["user_id","event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "reminders_series_id_fkey"
      columns: ["user_id","series_id"]
isOneToOne: false
      referencedRelation: "task_series"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "reminders_task_id_fkey"
      columns: ["user_id","task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"rituals": {
                  Row: {
                    "answers": NonNullable<Json>,"completed_at": string | null,"created_at": string,"day": string,"id": string,"ritual": string,"step": number,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answers"?: NonNullable<Json>,"completed_at"?: string | null,"created_at"?: string,"day": string,"id"?: string,"ritual": string,"step"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "answers"?: NonNullable<Json>,"completed_at"?: string | null,"created_at"?: string,"day"?: string,"id"?: string,"ritual"?: string,"step"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"routine_items": {
                  Row: {
                    "archived": boolean,"created_at": string,"id": string,"routine": string,"sort": number,"title": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "archived"?: boolean,"created_at"?: string,"id"?: string,"routine": string,"sort"?: number,"title": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "archived"?: boolean,"created_at"?: string,"id"?: string,"routine"?: string,"sort"?: number,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"routine_logs": {
                  Row: {
                    "created_at": string,"day": string,"id": string,"item_id": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"day": string,"id"?: string,"item_id": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"day"?: string,"id"?: string,"item_id"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "routine_logs_item_id_fkey"
      columns: ["user_id","item_id"]
isOneToOne: false
      referencedRelation: "routine_items"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"savings_entries": {
                  Row: {
                    "amount": number,"created_at": string,"day": string,"id": string,"note": string,"savings_id": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"created_at"?: string,"day": string,"id"?: string,"note"?: string,"savings_id": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "amount"?: number,"created_at"?: string,"day"?: string,"id"?: string,"note"?: string,"savings_id"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "savings_entries_savings_id_fkey"
      columns: ["user_id","savings_id"]
isOneToOne: false
      referencedRelation: "savings_goals"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"savings_goals": {
                  Row: {
                    "color": string,"created_at": string,"id": string,"name": string,"target": number,"target_date": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "color"?: string,"created_at"?: string,"id"?: string,"name": string,"target": number,"target_date"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "color"?: string,"created_at"?: string,"id"?: string,"name"?: string,"target"?: number,"target_date"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"songs": {
                  Row: {
                    "artist": string,"created_at": string,"id": string,"month": string,"note": string,"title": string,"updated_at": string,"url": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "artist"?: string,"created_at"?: string,"id"?: string,"month": string,"note"?: string,"title": string,"updated_at"?: string,"url"?: string,"user_id"?: string
                  }
                  Update: {
                    "artist"?: string,"created_at"?: string,"id"?: string,"month"?: string,"note"?: string,"title"?: string,"updated_at"?: string,"url"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"sticker_placements": {
                  Row: {
                    "created_at": string,"id": string,"rotation": number,"scale": number,"sticker": string,"surface": string,"updated_at": string,"user_id": string,"x": number,"y": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"rotation"?: number,"scale"?: number,"sticker": string,"surface": string,"updated_at"?: string,"user_id"?: string,"x": number,"y": number
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"rotation"?: number,"scale"?: number,"sticker"?: string,"surface"?: string,"updated_at"?: string,"user_id"?: string,"x"?: number,"y"?: number
                  }
                  Relationships: [
                    
                  ]
                },"sticky_notes": {
                  Row: {
                    "body": string,"color": string,"created_at": string,"id": string,"sort": number,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string,"color"?: string,"created_at"?: string,"id"?: string,"sort"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "body"?: string,"color"?: string,"created_at"?: string,"id"?: string,"sort"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"subscriptions": {
                  Row: {
                    "amount": number,"anchor": string,"color": string,"created_at": string,"cycle": string,"id": string,"name": string,"status": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"anchor": string,"color"?: string,"created_at"?: string,"cycle"?: string,"id"?: string,"name": string,"status"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "amount"?: number,"anchor"?: string,"color"?: string,"created_at"?: string,"cycle"?: string,"id"?: string,"name"?: string,"status"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"task_series": {
                  Row: {
                    "category_id": string | null,"color": string,"created_at": string,"description": string,"due_time": string | null,"ends_on": string | null,"every": number,"id": string,"priority": number,"project_id": string | null,"starts_on": string,"title": string,"unit": string,"updated_at": string,"user_id": string,"weekdays": (number)[]
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id"?: string | null,"color"?: string,"created_at"?: string,"description"?: string,"due_time"?: string | null,"ends_on"?: string | null,"every"?: number,"id"?: string,"priority"?: number,"project_id"?: string | null,"starts_on": string,"title": string,"unit": string,"updated_at"?: string,"user_id"?: string,"weekdays"?: (number)[]
                  }
                  Update: {
                    "category_id"?: string | null,"color"?: string,"created_at"?: string,"description"?: string,"due_time"?: string | null,"ends_on"?: string | null,"every"?: number,"id"?: string,"priority"?: number,"project_id"?: string | null,"starts_on"?: string,"title"?: string,"unit"?: string,"updated_at"?: string,"user_id"?: string,"weekdays"?: (number)[]
                  }
                  Relationships: [
                    {
      foreignKeyName: "task_series_category_id_fkey"
      columns: ["user_id","category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "task_series_project_id_fkey"
      columns: ["user_id","project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"tasks": {
                  Row: {
                    "category_id": string | null,"color": string,"completed_at": string | null,"created_at": string,"description": string,"due_date": string | null,"due_time": string | null,"goal_id": string | null,"id": string,"occurrence_date": string | null,"priority": number,"project_id": string | null,"series_id": string | null,"skipped": boolean,"sort": number,"status": string,"title": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id"?: string | null,"color"?: string,"completed_at"?: string | null,"created_at"?: string,"description"?: string,"due_date"?: string | null,"due_time"?: string | null,"goal_id"?: string | null,"id"?: string,"occurrence_date"?: string | null,"priority"?: number,"project_id"?: string | null,"series_id"?: string | null,"skipped"?: boolean,"sort"?: number,"status"?: string,"title": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "category_id"?: string | null,"color"?: string,"completed_at"?: string | null,"created_at"?: string,"description"?: string,"due_date"?: string | null,"due_time"?: string | null,"goal_id"?: string | null,"id"?: string,"occurrence_date"?: string | null,"priority"?: number,"project_id"?: string | null,"series_id"?: string | null,"skipped"?: boolean,"sort"?: number,"status"?: string,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "tasks_category_id_fkey"
      columns: ["user_id","category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "tasks_goal_id_fkey"
      columns: ["user_id","goal_id"]
isOneToOne: false
      referencedRelation: "goals"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "tasks_project_id_fkey"
      columns: ["user_id","project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["user_id","id"]
    },{
      foreignKeyName: "tasks_series_id_fkey"
      columns: ["user_id","series_id"]
isOneToOne: false
      referencedRelation: "task_series"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"time_blocks": {
                  Row: {
                    "color": string,"created_at": string,"day": string,"end_min": number,"id": string,"start_min": number,"task_id": string | null,"title": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "color"?: string,"created_at"?: string,"day": string,"end_min": number,"id"?: string,"start_min": number,"task_id"?: string | null,"title": string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "color"?: string,"created_at"?: string,"day"?: string,"end_min"?: number,"id"?: string,"start_min"?: number,"task_id"?: string | null,"title"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "time_blocks_task_id_fkey"
      columns: ["user_id","task_id"]
isOneToOne: false
      referencedRelation: "tasks"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"transactions": {
                  Row: {
                    "amount": number,"category_id": string | null,"created_at": string,"day": string,"id": string,"kind": string,"label": string,"method": string,"notes": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"category_id"?: string | null,"created_at"?: string,"day": string,"id"?: string,"kind": string,"label"?: string,"method"?: string,"notes"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "amount"?: number,"category_id"?: string | null,"created_at"?: string,"day"?: string,"id"?: string,"kind"?: string,"label"?: string,"method"?: string,"notes"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "transactions_category_id_fkey"
      columns: ["user_id","category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"watchlist": {
                  Row: {
                    "color": string,"created_at": string,"id": string,"kind": string,"media_id": string | null,"notes": string,"platforms": NonNullable<Json>,"rating": number | null,"status": string,"title": string,"updated_at": string,"user_id": string,"watched_on": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "color"?: string,"created_at"?: string,"id"?: string,"kind"?: string,"media_id"?: string | null,"notes"?: string,"platforms"?: NonNullable<Json>,"rating"?: number | null,"status"?: string,"title": string,"updated_at"?: string,"user_id"?: string,"watched_on"?: string | null
                  }
                  Update: {
                    "color"?: string,"created_at"?: string,"id"?: string,"kind"?: string,"media_id"?: string | null,"notes"?: string,"platforms"?: NonNullable<Json>,"rating"?: number | null,"status"?: string,"title"?: string,"updated_at"?: string,"user_id"?: string,"watched_on"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "watchlist_media_id_fkey"
      columns: ["user_id","media_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["user_id","id"]
    }
                  ]
                },"weekly_checkins": {
                  Row: {
                    "answers": NonNullable<Json>,"created_at": string,"id": string,"updated_at": string,"user_id": string,"week_start": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answers"?: NonNullable<Json>,"created_at"?: string,"id"?: string,"updated_at"?: string,"user_id"?: string,"week_start": string
                  }
                  Update: {
                    "answers"?: NonNullable<Json>,"created_at"?: string,"id"?: string,"updated_at"?: string,"user_id"?: string,"week_start"?: string
                  }
                  Relationships: [
                    
                  ]
                },"weekly_reviews": {
                  Row: {
                    "answers": NonNullable<Json>,"completed_at": string | null,"created_at": string,"id": string,"intention": string,"step": number,"updated_at": string,"user_id": string,"week_start": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answers"?: NonNullable<Json>,"completed_at"?: string | null,"created_at"?: string,"id"?: string,"intention"?: string,"step"?: number,"updated_at"?: string,"user_id"?: string,"week_start": string
                  }
                  Update: {
                    "answers"?: NonNullable<Json>,"completed_at"?: string | null,"created_at"?: string,"id"?: string,"intention"?: string,"step"?: number,"updated_at"?: string,"user_id"?: string,"week_start"?: string
                  }
                  Relationships: [
                    
                  ]
                },"wellbeing_days": {
                  Row: {
                    "created_at": string,"day": string,"energy": number | null,"id": string,"mood": number | null,"movement_kind": string,"movement_minutes": number | null,"note": string,"screen_minutes": number | null,"sleep_minutes": number | null,"sleep_quality": number | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"day": string,"energy"?: number | null,"id"?: string,"mood"?: number | null,"movement_kind"?: string,"movement_minutes"?: number | null,"note"?: string,"screen_minutes"?: number | null,"sleep_minutes"?: number | null,"sleep_quality"?: number | null,"updated_at"?: string,"user_id"?: string
                  }
                  Update: {
                    "created_at"?: string,"day"?: string,"energy"?: number | null,"id"?: string,"mood"?: number | null,"movement_kind"?: string,"movement_minutes"?: number | null,"note"?: string,"screen_minutes"?: number | null,"sleep_minutes"?: number | null,"sleep_quality"?: number | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"wishlist": {
                  Row: {
                    "bought_on": string | null,"created_at": string,"id": string,"name": string,"notes": string,"price": number | null,"priority": number,"updated_at": string,"url": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "bought_on"?: string | null,"created_at"?: string,"id"?: string,"name": string,"notes"?: string,"price"?: number | null,"priority"?: number,"updated_at"?: string,"url"?: string,"user_id"?: string
                  }
                  Update: {
                    "bought_on"?: string | null,"created_at"?: string,"id"?: string,"name"?: string,"notes"?: string,"price"?: number | null,"priority"?: number,"updated_at"?: string,"url"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            "premium_summary": {
                  Row: {
                    "detail": string | null,"measure": string | null,"people": number | null,"total": number | null
                  }
                  ComputedFields: never
                  Relationships: [
                    
                  ]
                }
          }
          Functions: {
            "delete_my_account":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"what_changed":
{ Args: Record<PropertyKey, never>; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
