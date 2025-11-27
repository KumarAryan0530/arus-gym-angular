import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RitaWidgetComponent } from './components/rita-widget.component';
import { GymFeature } from './models/types';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RitaWidgetComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  isRitaOpen = false;
  GymFeature = GymFeature;

  features = [
    {
      title: GymFeature.POOL,
      desc: '25m temperature controlled lap pool for cardio and recovery sessions.',
      icon: '🏊‍♂️'
    },
    {
      title: GymFeature.CROSSFIT,
      desc: 'Dedicated arena with battle ropes, tires, and rigs for high intensity training.',
      icon: '🏋️‍♂️'
    },
    {
      title: GymFeature.SAUNA,
      desc: 'Relax your muscles after a hard workout in our steam and sauna rooms.',
      icon: '🧖‍♀️'
    },
    {
      title: GymFeature.TRAINERS,
      desc: 'Elite personal trainers to guide your nutrition and workout plans.',
      icon: '💪'
    }
  ];

  pricingPlans = [
    {
      title: 'Standard',
      price: '2,000',
      features: ['Access to gym floor', 'Locker access', '1 Fitness Assessment'],
      recommended: false
    },
    {
      title: '30-Day Challenge',
      price: '4,999',
      features: [
        'Custom Diet Plan',
        '4 Personal Training Sessions',
        'Full Gym Access',
        'Weekly Progress Tracking',
        'T-Shirt & Shaker'
      ],
      recommended: true
    },
    {
      title: 'Annual Elite',
      price: '18,000',
      features: ['All Access (Gym+Pool)', 'Unlimited Classes', 'Monthly PT Session', 'Guest Passes'],
      recommended: false
    }
  ];

  openRita() {
    this.isRitaOpen = true;
  }

  closeRita() {
    this.isRitaOpen = false;
  }
}
