import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  ScrollView,
} from 'react-native';
import React from 'react';
import LinearGradient from 'react-native-linear-gradient';
import colors from '../../styles/colors';

const MenuActivity = ({ navigation }: any) => {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bgcolor }}>
      <ScrollView>
        <View style={styles.container}>
          <Text
            style={{
              color: colors.primary,
              fontSize: 20,
              marginTop: 20,
              marginBottom: 5,
              alignSelf: 'center',
            }}
          >
            My Account
          </Text>

          <View style={styles.profileSection}>
            {/* Main row container */}
            <View style={styles.mainRow}>
              {/* User Info */}
              <View style={styles.userInfo}>
                <Text style={styles.userName}>Sunil</Text>
                <Text style={styles.userPhone}>9441085061</Text>
              </View>

              {/* Edit Button */}

              <TouchableOpacity>
                <View style={{ flexDirection: 'row' }}>
                  <Image
                    source={require('../../assets/images/edit.png')}
                    style={{
                      width: 12,
                      height: 12,
                      tintColor: colors.blue,
                      alignSelf: 'center',
                      marginEnd: 5,
                    }}
                  />
                  <Text style={styles.editButtonText}>Edit</Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* Savings Banner with Gradient */}
            <LinearGradient
              colors={['#ff8f66', colors.primary, '#ff8f66']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.savingsContainer}
            >
              <Text style={styles.savingsText}>You saved ₹25 with LUZO</Text>
            </LinearGradient>
          </View>

          <View style={styles.inputcard}>
            <View style={styles.inputContainer}>
              <View>
                <Image
                  source={require('../../assets/images/myappointment.png')}
                  style={styles.imgcard}
                />
              </View>
              <Text style={styles.titleText}> My Appoinments</Text>
              <Image
                source={require('../../assets/images/rightarrow.png')}
                style={styles.imagmove}
              />
            </View>
          </View>

          <View style={styles.inputcard}>
            <View style={styles.inputContainer}>
              <View>
                <Image
                  source={require('../../assets/images/wallet.png')}
                  style={styles.imgcard}
                />
              </View>
              <Text style={styles.titleText}> LUZO Wallet</Text>
              <Image
                source={require('../../assets/images/rightarrow.png')}
                style={styles.imagmove}
              />
            </View>
          </View>

          <View style={styles.titleView}>
            <View style={styles.viewLine} />
            <Text style={styles.textheading}>Gift Cards</Text>
            <View style={styles.viewLine} />
          </View>

          <View style={styles.generalview}>
            <View style={styles.inputContainer}>
              <View>
                <Image
                  source={require('../../assets/images/buycard.png')}
                  style={styles.imgcard}
                />
              </View>
              <Text style={styles.titleText}> Buy Gift card</Text>
              <Image
                source={require('../../assets/images/rightarrow.png')}
                style={styles.imagmove}
              />
            </View>

            <View style={styles.cardViewLine} />

            <View style={styles.inputContainer}>
              <View>
                <Image
                  source={require('../../assets/images/claimcard.png')}
                  style={styles.imgcard}
                />
              </View>
              <Text style={styles.titleText}>Claim Gift Card</Text>
              <Image
                source={require('../../assets/images/rightarrow.png')}
                style={styles.imagmove}
              />
            </View>

            <View style={styles.cardViewLine} />

            <View style={styles.inputContainer}>
              <View>
                <Image
                  source={require('../../assets/images/purchasecard.png')}
                  style={styles.imgcard}
                />
              </View>
              <Text style={styles.titleText}> Purchase History</Text>
              <Image
                source={require('../../assets/images/rightarrow.png')}
                style={styles.imagmove}
              />
            </View>
          </View>

          <View style={styles.titleView}>
            <View style={styles.viewLine} />
            <Text style={styles.textheading}>Spread the love</Text>
            <View style={styles.viewLine} />
          </View>

          <View style={styles.generalview}>
            <View style={styles.inputContainer}>
              <View>
                <Image
                  source={require('../../assets/images/invite.png')}
                  style={styles.imgcard}
                />
              </View>
              <Text style={styles.titleText}> Invite Friends & Family</Text>
              <Image
                source={require('../../assets/images/rightarrow.png')}
                style={styles.imagmove}
              />
            </View>

            <View style={styles.cardViewLine} />

            <View style={styles.inputContainer}>
              <View>
                <Image
                  source={require('../../assets/images/share.png')}
                  style={styles.imgcard}
                />
              </View>
              <Text style={styles.titleText}> Share App</Text>
              <Image
                source={require('../../assets/images/rightarrow.png')}
                style={styles.imagmove}
              />
            </View>
          </View>

          <View style={styles.titleView}>
            <View style={styles.viewLine} />
            <Text style={styles.textheading}>More</Text>
            <View style={styles.viewLine} />
          </View>

          <View style={styles.generalview}>
            <View style={styles.inputContainer1}>
              <Text style={styles.titleText}> Contact US</Text>
              <Image
                source={require('../../assets/images/whatsapp.jpeg')}
                style={styles.socialimg}
              />
            </View>

            <View style={styles.cardViewLine} />

            <View style={styles.inputContainer1}>
              <Text style={styles.titleText}> Share App</Text>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}
              >
                <Image
                  source={require('../../assets/images/instagram.jpeg')}
                  style={styles.socialimg}
                />
                <Image
                  source={require('../../assets/images/youtube.png')}
                  style={styles.socialimg}
                />
                <Image
                  source={require('../../assets/images/facebook.png')}
                  style={styles.socialimg}
                />
              </View>
            </View>
          </View>
          <View style={styles.generalview}>
            <View style={styles.inputContainer}>
              <View>
                <Image
                  source={require('../../assets/images/faq.png')}
                  style={styles.imgcard}
                />
              </View>
              <Text style={styles.titleText}> FAQ's</Text>
              <Image
                source={require('../../assets/images/rightarrow.png')}
                style={styles.imagmove}
              />
            </View>

            <View style={styles.cardViewLine} />

            <View style={styles.inputContainer}>
              <View>
                <Image
                  source={require('../../assets/images/terms.png')}
                  style={styles.imgcard}
                />
              </View>
              <Text style={styles.titleText}> Terms & Conditions</Text>
              <Image
                source={require('../../assets/images/rightarrow.png')}
                style={styles.imagmove}
              />
            </View>

            <View style={styles.cardViewLine} />

            <View style={styles.inputContainer}>
              <View>
                <Image
                  source={require('../../assets/images/privacypolicy.png')}
                  style={styles.imgcard}
                />
              </View>
              <Text style={styles.titleText}> Privacy Policy</Text>
              <Image
                source={require('../../assets/images/rightarrow.png')}
                style={styles.imagmove}
              />
            </View>

            <View style={styles.cardViewLine} />

            <View style={styles.inputContainer}>
              <View>
                <Image
                  source={require('../../assets/images/logout.png')}
                  style={styles.imgcard}
                />
              </View>
              <Text style={styles.titleText}> Logout</Text>
              <Image
                source={require('../../assets/images/rightarrow.png')}
                style={styles.imagmove}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default MenuActivity;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgcolor,
  },
  topview: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    marginBottom: 6,
    padding: 5,
    alignItems: 'center',
  },
  card: {
    height: 30,
    width: 30,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: colors.white,
    elevation: 3,
    marginLeft: 10,
    marginTop: 15,
    justifyContent: 'center',
  },
  imag: {
    height: 12,
    width: 12,
  },
  headerText: {
    color: colors.blue,
    fontSize: 22,
    marginLeft: 80,
  },
  imgcard: {
    height: 20,
    width: 20,
    marginRight: 10,
  },
  profileSection: {
    backgroundColor: colors.white,
    marginTop: 10,
    marginBottom: 10,
    marginLeft: 10,
    marginRight: 10,
    borderRadius: 10,
    shadowColor: colors.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 5,
    overflow: 'hidden', // Important for gradient corners
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 17,
    color: colors.black,
    marginBottom: 3,
    fontWeight: '400',
  },
  userPhone: {
    fontSize: 14,
    color: colors.gray,
    fontWeight: '300',
  },
  editButtonText: {
    color: colors.blue,
    fontSize: 15,
    fontWeight: '400',
  },
  savingsContainer: {
    backgroundColor: colors.blue,
    borderRadius: 5,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderColor: colors.lightblue,
  },
  savingsText: {
    color: colors.white,
    padding: 8,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  generalview: {
    borderColor: colors.white,
    borderWidth: 1,
    borderRadius: 15,
    backgroundColor: colors.white,
    elevation: 6,
    marginTop: 5,
    marginBottom: 5,
    marginHorizontal: 10,
  },

  titleView: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    marginLeft: 25,
    marginRight: 25,
    marginBottom: 10,
  },

  viewLine: {
    flex: 1,
    height: 0.4,
    backgroundColor: colors.lightgray,
  },
  textheading: {
    marginHorizontal: 10,
    fontSize: 15,
    fontWeight: '400',
    color: colors.black,
  },

  cardViewLine: {
    flex: 1,
    height: 0.5,
    marginLeft: 20,
    marginRight: 20,
    backgroundColor: colors.lightgraytoo,
  },

  inputcard: {
    borderColor: colors.white,
    borderRadius: 15,
    backgroundColor: colors.white,
    marginTop: 5,
    marginBottom: 5,
    marginHorizontal: 10,
    elevation: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomColor: 'lightgray',
  },
  inputContainer1: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomColor: 'lightgray',
  },
  titleText: {
    flex: 1,
    fontSize: 14,
    color: colors.black,
    fontWeight: '400',
  },
  icon: {
    marginRight: 10,
  },
  imagmove: {
    height: 15,
    width: 15,
    tintColor: colors.black,
  },
  moreconatiner: {
    borderColor: colors.white,
    borderRadius: 10,
    backgroundColor: colors.white,
    marginTop: 10,
    marginHorizontal: 10,
    elevation: 6,
  },
  socialimg: {
    height: 40,
    width: 40,
    marginTop: 10,
  },
  followus: {
    flexDirection: 'row',
  },
});
