import os
from groq import Groq

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


def get_ai_verdict(map_name, results_list):
    stats_summary = "\n".join([
        f"- {r['algorithm']}: {r['execution_time_ms']}ms, {r['nodes_explored']} nodes, path: {r['path_length']}"
        for r in results_list
    ])

    # CLEANER PROMPT: No prefixes allowed
    system_msg = "You are a Senior Algorithm Engineer. Output ONLY a 2-sentence technical analysis. Do not include labels like 'AI Verdict:' or 'Analysis:'."
    
    user_msg = f"""
    Map: {map_name}
    Data:
    {stats_summary}
    
    Task: Provide a concise, 2-sentence technical verdict. 
    Mention which algorithm was most efficient for this specific geometry and why. 
    Keep it professional and academic.
    """

    chat_completion = client.chat.completions.create(
        messages=[
            {"role": "system", "content": system_msg},
            {"role": "user", "content": user_msg}
        ],
        model="llama-3.3-70b-versatile",
        temperature=0.1, # Lower temperature = less "creativity" / garbage
    )

    return chat_completion.choices[0].message.content.strip()

