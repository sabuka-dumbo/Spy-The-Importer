from django.shortcuts import render, redirect
from django.views.decorators.csrf import csrf_exempt
import random
from .word_data import WORD_DATA
import json

def index(request):
    return render(request, 'index.html')

def next_view(request):
    if request.method == "POST":
        players = request.POST.getlist('players')
        
        category_keys = [
            'General', 'Georgians', 'Foreigners', 
            'Food', 'Brands', 'Countries', 
            'Emotions', 'Hobbies', 'Movies', 
            'Professions', 'GE Songs', 'Int Songs', 
            'Superheroes', 'Nature', 'Internet', 
            'Animals'
        ]

        word_pool = []
        for key in category_keys:
            if request.POST.get(key) == '1':
                word_pool.extend(WORD_DATA.get(key, []))

        if not word_pool:
            chosen_entry = {"name_geo": "არჩეული არაა", "hint": "აირჩიეთ კატეგორია"}
        else:
            chosen_entry = random.choice(word_pool)

        impostor_count = int(request.POST.get('impostor_count', 1))
        imposters = random.sample(players, min(impostor_count, len(players)))
        
        troll_mode = request.POST.get('troll_mode') == 'on'
        time_limit_active = request.POST.get('time_limit') == 'on'

        troll_hints = []
        if troll_mode and word_pool:
            troll_hints.append(chosen_entry['hint'])
            
            while len(troll_hints) < len(players):
                fake_hint = random.choice(word_pool)['name_geo']
                if fake_hint not in troll_hints:
                    troll_hints.append(fake_hint)
            
            random.shuffle(troll_hints)

        players_json = json.dumps(players)
        imposters_json = json.dumps(imposters)

        if request.POST.get("hint_for_imposter") == "1":
            main_hint2 = chosen_entry['hint']
        else:
            main_hint2 = "No hint"

        print(main_hint2)
        
        context = {
            "players": players_json,
            "imposters": imposters_json,
            "secret_word": chosen_entry['name_geo'],
            "main_hint": main_hint2,
            "time_limit": "5 Minutes" if time_limit_active else "No",
            "troll_mode": troll_mode,
            "troll_hints": json.dumps(troll_hints) if troll_hints else "[]",
            "impostor_count": impostor_count,
        }
        return render(request, 'next_page.html', context)
    
    # If not POST, redirect to home
    return redirect('home_view')