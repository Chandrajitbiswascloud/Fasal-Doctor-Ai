import { createClient } from "@/lib/supabase/client";
import { DiagnosisResult } from "@/types/crop";
import { Database } from "@/types/database";

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

export async function saveDiagnosisToSupabase(
  result: DiagnosisResult,
  userId?: string | null,
  guestSessionId?: string,
  imageUrl?: string
) {
  try {
    const supabase = createClient();
    const insertPayload: Database["public"]["Tables"]["diagnoses"]["Insert"] = {
      user_id: userId || null,
      guest_session_id: guestSessionId || null,
      crop_name: result.crop.name,
      crop_scientific_name: result.crop.scientificName || null,
      disease_name: result.condition.diseaseName,
      pathogen_type: result.condition.pathogenType,
      severity: result.condition.severity,
      confidence: result.condition.confidence,
      image_url: imageUrl || null,
      symptoms: result.symptoms,
      causes: result.causes,
      organic_treatments: result.treatments.organic as any,
      chemical_treatments: result.treatments.chemical as any,
      preventive_measures: result.treatments.preventive,
      spray_advisory: result.sprayAdvisory as any,
      disclaimer: result.disclaimer,
    };

    const { data, error } = await (supabase.from("diagnoses") as any)
      .insert(insertPayload)
      .select()
      .single();

    if (error) {
      console.warn("Failed to persist diagnosis record:", error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.warn("Supabase save error (running in local fallback mode):", err);
    return null;
  }
}

export async function fetchRecentScans(userId?: string, guestSessionId?: string) {
  try {
    const supabase = createClient();
    let query = supabase
      .from("diagnoses")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20);

    if (userId) {
      query = query.eq("user_id", userId);
    } else if (guestSessionId) {
      query = query.eq("guest_session_id", guestSessionId);
    }

    const { data, error } = await query;
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function submitDiagnosisFeedback(
  diagnosisId: string,
  isAccurate: boolean,
  notes?: string,
  treatmentApplied?: string,
  userId?: string
) {
  try {
    const supabase = createClient();
    const { data, error } = await (supabase.from("diagnosis_feedback") as any).insert({
      diagnosis_id: diagnosisId,
      user_id: userId || null,
      is_accurate: isAccurate,
      farmer_notes: notes || null,
      treatment_applied: treatmentApplied || "none",
    });

    if (error) throw error;
    return data;
  } catch (err) {
    console.warn("Feedback submission error:", err);
    return null;
  }
}

export async function deleteDiagnosisFromSupabase(diagnosisId: string, userId?: string) {
  try {
    const supabase = createClient();
    let query = (supabase.from("diagnoses") as any).delete().eq("id", diagnosisId);
    if (userId) {
      query = query.eq("user_id", userId);
    }
    const { error } = await query;
    if (error) throw error;
    return true;
  } catch (err) {
    console.warn("Diagnosis delete error (running in local fallback mode):", err);
    return false;
  }
}

export async function getFarmerProfile(userId: string): Promise<ProfileRow | null> {
  try {
    const supabase = createClient();
    const { data, error } = await (supabase.from("profiles") as any)
      .select("*")
      .eq("id", userId)
      .single();

    if (error || !data) return null;
    return data as ProfileRow;
  } catch {
    return null;
  }
}

export async function updateFarmerProfile(
  userId: string,
  updates: Partial<Database["public"]["Tables"]["profiles"]["Update"]>
) {
  try {
    const supabase = createClient();
    const { data, error } = await (supabase.from("profiles") as any)
      .update(updates)
      .eq("id", userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (err) {
    console.warn("Profile update error:", err);
    return null;
  }
}

export async function createOrGetAssistantConversation(
  userId: string,
  title: string = "নতুন কথোপকথন",
  language: "bn" | "hi" | "en" = "bn"
) {
  try {
    const supabase = createClient();
    const { data, error } = await (supabase.from("assistant_conversations") as any)
      .insert({
        user_id: userId,
        title,
        language,
      })
      .select()
      .single();

    if (error) {
      console.warn("Failed to create assistant conversation:", error.message);
      return null;
    }
    return data;
  } catch (err) {
    console.warn("Conversation creation error (running in local fallback mode):", err);
    return null;
  }
}

export async function saveAssistantMessage(
  conversationId: string,
  sender: "user" | "assistant",
  messageText: string
) {
  try {
    const supabase = createClient();
    const { data, error } = await (supabase.from("assistant_messages") as any)
      .insert({
        conversation_id: conversationId,
        sender,
        message_text: messageText,
      })
      .select()
      .single();

    if (error) {
      console.warn("Failed to save assistant message:", error.message);
      return null;
    }

    // Update conversation timestamp
    await (supabase.from("assistant_conversations") as any)
      .update({ updated_at: new Date().toISOString() })
      .eq("id", conversationId);

    return data;
  } catch (err) {
    console.warn("Message save error (running in local fallback mode):", err);
    return null;
  }
}

export async function fetchAssistantMessages(conversationId: string) {
  try {
    const supabase = createClient();
    const { data, error } = await (supabase.from("assistant_messages") as any)
      .select("*")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });

    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}

export async function listUserConversations(userId: string) {
  try {
    const supabase = createClient();
    const { data, error } = await (supabase.from("assistant_conversations") as any)
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false })
      .limit(15);

    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}
