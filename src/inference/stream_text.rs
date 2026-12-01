use super::helpers::{EventTxLock, push_capped_reasoning, send_event};
use crate::tui::AgentEvent;

pub(super) struct ThinkStreamState {
    pub is_thinking: bool,
    pub in_thought_block: bool,
    pub first_token: bool,
    pub tag_residue: String,
    pub got_native_thinking: bool,
}

impl ThinkStreamState {
    pub(super) fn new(is_reasoning: bool, in_thought_initial: bool) -> Self {
        Self {
            is_thinking: is_reasoning,
            in_thought_block: in_thought_initial,
            first_token: true,
            tag_residue: String::new(),
            got_native_thinking: false,
        }
    }
}

pub(super) fn emit_reasoning(
    reasoning_content: &mut String,
    chunk: &str,
    event_tx: &EventTxLock,
    skip_record: bool,
    cap: bool,
    mlx_status: bool,
) {
    if !skip_record {
        if cap {
            push_capped_reasoning(reasoning_content, chunk);
        } else {
            reasoning_content.push_str(chunk);
        }
        send_event(event_tx, AgentEvent::ReasoningToken(chunk.to_string()));
        if mlx_status {
            send_event(
                event_tx,
                AgentEvent::SubagentStatus(Some(format!(
                    "⚡ MLX Engine: Reasoning... ({} chars)",
                    reasoning_content.len()
                ))),
            );
        }
    }
}

pub(super) fn starts_with_implicit_thinking(text: &str) -> bool {
    let lower = text.trim_start().to_lowercase();
    [
        "thinking...",
        "thinking",
        "hmm",
        "let me think",
        "i need to think",
    ]
    .iter()
    .any(|&p| lower.starts_with(p))
}

pub(super) fn starts_with_transition_phrase(after_nl: &str) -> bool {
    let lower = after_nl.to_lowercase();
    [
        "i will",
        "i'll",
        "i'm going to",
        "now",
        "starting",
        "let's begin",
        "here is",
        "i have",
        "first,",
        "certainly!",
        "certainly,",
        "hello!",
        "hi!",
        "okay,",
    ]
    .iter()
    .any(|&t| lower.starts_with(t))
}

pub(super) fn find_thought_marker_pos(slice: &str) -> Option<(usize, usize)> {
    let upper = slice.to_ascii_uppercase();
    ["THOUGHT:", "PLAN:", "REASONING:", "ANALYSIS:", "[MISSION]"]
        .iter()
        .filter_map(|&marker| upper.find(marker).map(|idx| (idx, marker.len())))
        .min_by_key(|&(idx, _)| idx)
}

pub(super) fn marker_slice_bounds(
    slice: &str,
    found_idx: usize,
    marker_len: usize,
) -> (&str, usize) {
    let mut start_idx = found_idx;
    while start_idx > 0 && slice.as_bytes().get(start_idx - 1).copied() == Some(b'*') {
        start_idx -= 1;
    }
    let before = slice.get(..start_idx).unwrap_or("");

    let mut end_idx = found_idx + marker_len;
    while matches!(slice.as_bytes().get(end_idx), Some(b':' | b'*' | b' ')) {
        end_idx += 1;
    }
    (before, end_idx)
}

pub(super) fn find_partial_end_residue(slice: &str) -> usize {
    let mut save_residue = 0;
    for i in 1..=7 {
        if let Some(prefix) = "```json".get(..i)
            && slice.ends_with(prefix)
        {
            save_residue = i;
        }
    }
    for i in 1..=5 {
        if let Some(prefix) = "DONE:".get(..i)
            && slice.ends_with(prefix)
        {
            save_residue = i;
        }
    }
    save_residue
}

pub(super) fn step_explicit_thinking(
    slice: &str,
    current_pos: &mut usize,
    state: &mut ThinkStreamState,
    reasoning_content: &mut String,
    event_tx: &EventTxLock,
    clear_first_on_exit: bool,
) -> bool {
    if let Some((reasoning, _)) = slice.split_once("</think>") {
        emit_reasoning(
            reasoning_content,
            reasoning,
            event_tx,
            state.got_native_thinking,
            !clear_first_on_exit,
            false,
        );
        state.is_thinking = false;
        *current_pos += reasoning.len() + 8;
        if clear_first_on_exit && state.first_token {
            state.first_token = false;
            send_event(event_tx, AgentEvent::Thinking(None));
            send_event(event_tx, AgentEvent::SubagentStatus(None));
        }
        return false;
    }

    if let Some((reasoning, _)) = slice
        .split_once("```json")
        .or_else(|| slice.split_once("{\"tool\":"))
    {
        emit_reasoning(
            reasoning_content,
            reasoning,
            event_tx,
            state.got_native_thinking,
            false,
            false,
        );
        state.is_thinking = false;
        if clear_first_on_exit {
            if state.first_token {
                state.first_token = false;
                send_event(event_tx, AgentEvent::Thinking(None));
                send_event(event_tx, AgentEvent::SubagentStatus(None));
            }
        } else {
            send_event(event_tx, AgentEvent::Thinking(None));
        }
        *current_pos += reasoning.len();
        return false;
    }

    if let Some(last_lt) = slice.rfind('<')
        && let Some((before, pot_tag)) = slice.get(..last_lt).zip(slice.get(last_lt..))
        && "</think>".starts_with(pot_tag)
    {
        if !before.is_empty() {
            emit_reasoning(
                reasoning_content,
                before,
                event_tx,
                state.got_native_thinking,
                false,
                false,
            );
        }
        state.tag_residue = pot_tag.to_string();
        return true;
    }

    emit_reasoning(
        reasoning_content,
        slice,
        event_tx,
        state.got_native_thinking,
        false,
        false,
    );
    true
}

pub(super) fn step_in_thought_block(
    slice: &str,
    current_pos: &mut usize,
    state: &mut ThinkStreamState,
    reasoning_content: &mut String,
    event_tx: &EventTxLock,
    check_close_think: bool,
    save_partial_delims: bool,
) -> bool {
    if let Some((reasoning, _)) = slice
        .split_once("```json")
        .or_else(|| slice.split_once("DONE:"))
    {
        emit_reasoning(reasoning_content, reasoning, event_tx, false, false, false);
        state.in_thought_block = false;
        send_event(event_tx, AgentEvent::Thinking(None));
        *current_pos += reasoning.len();
        return false;
    }

    let upper = slice.to_ascii_uppercase();
    if let Some(mission_idx) = upper.find("[/MISSION]")
        && let Some(reasoning) = slice.get(..mission_idx)
    {
        emit_reasoning(reasoning_content, reasoning, event_tx, false, false, false);
        send_event(event_tx, AgentEvent::Thinking(None));
        state.in_thought_block = false;
        *current_pos += mission_idx + 10;
        return false;
    }

    if check_close_think
        && let Some(think_idx) = upper.find("</THINK>")
        && let Some(reasoning) = slice.get(..think_idx)
    {
        emit_reasoning(reasoning_content, reasoning, event_tx, false, false, false);
        send_event(event_tx, AgentEvent::Thinking(None));
        state.in_thought_block = false;
        *current_pos += think_idx + 8;
        return false;
    }

    if let Some((reasoning_before_nl, after_nl)) = slice.split_once("\n\n") {
        if starts_with_transition_phrase(after_nl) {
            emit_reasoning(
                reasoning_content,
                reasoning_before_nl,
                event_tx,
                false,
                false,
                save_partial_delims,
            );
            state.in_thought_block = false;
            send_event(event_tx, AgentEvent::Thinking(None));
            *current_pos += reasoning_before_nl.len();
        } else {
            let reasoning = slice.get(..reasoning_before_nl.len() + 2).unwrap_or(slice);
            emit_reasoning(
                reasoning_content,
                reasoning,
                event_tx,
                false,
                false,
                save_partial_delims,
            );
            *current_pos += reasoning.len();
        }
        return false;
    }

    let save_residue = if save_partial_delims {
        find_partial_end_residue(slice)
    } else {
        0
    };
    if save_residue > 0 {
        let safe_len = slice.len() - save_residue;
        let safe_part = slice.get(..safe_len).unwrap_or("");
        emit_reasoning(
            reasoning_content,
            safe_part,
            event_tx,
            false,
            false,
            save_partial_delims,
        );
        state.tag_residue = slice.get(safe_len..).unwrap_or("").to_string();
    } else {
        emit_reasoning(
            reasoning_content,
            slice,
            event_tx,
            false,
            false,
            save_partial_delims,
        );
    }
    true
}
