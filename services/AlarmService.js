import { Audio } from 'expo-av';

class AlarmService {
  constructor() {
    this.alarmSound = null;
    this.isPlaying = false;
  }

  async startAlarm() {
    try {
      if (this.isPlaying) {
        return; // Already playing
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' },
        { shouldPlay: true, isLooping: true, volume: 1.0 }
      );
      
      this.alarmSound = sound;
      this.isPlaying = true;
    } catch (error) {
      console.error('Alarm error:', error);
      throw error;
    }
  }

  async stopAlarm() {
    try {
      if (this.alarmSound && this.isPlaying) {
        await this.alarmSound.stopAsync();
        await this.alarmSound.unloadAsync();
        this.alarmSound = null;
        this.isPlaying = false;
      }
    } catch (error) {
      console.error('Stop alarm error:', error);
      throw error;
    }
  }

  async testAlarm(duration = 3000) {
    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' },
        { shouldPlay: true, isLooping: false, volume: 0.8 }
      );
      
      setTimeout(async () => {
        await sound.stopAsync();
        await sound.unloadAsync();
      }, duration);
      
    } catch (error) {
      console.error('Test alarm error:', error);
      throw error;
    }
  }

  getStatus() {
    return {
      isPlaying: this.isPlaying,
      hasSound: !!this.alarmSound
    };
  }
}

export default new AlarmService();
